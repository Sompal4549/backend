import { randomUUID } from 'crypto';
import * as repo from '../repositories/project-planner.repository';
import {
  PlannerRequestIntent,
  PlannerRequestState,
} from '../models/project-planner-request.model';
import {
  REQUEST_STATES,
  validateContactPayload,
  validateFullProjectPayload,
} from '../validators/project-planner.validator';
import { AppError } from '../utils/app-error';
import { savePrivateFile } from './private-upload.service';
import { notifyPlannerEvent } from './project-planner-notify.service';
import { LeadModel } from '../models/lead.model';

export const verifyFileMagicBytes = (
  buffer: Buffer,
  originalName: string
): 'CLEAN' | 'REJECTED' => {
  if (!buffer || buffer.length < 4) return 'REJECTED';
  const ext = originalName.toLowerCase().split('.').pop() || '';
  const hex = buffer.subarray(0, 8).toString('hex').toUpperCase();
  const ascii = buffer.subarray(0, 4).toString('ascii');
  if (ext === 'pdf') return ascii === '%PDF' ? 'CLEAN' : 'REJECTED';
  if (ext === 'png') return hex.startsWith('89504E47') ? 'CLEAN' : 'REJECTED';
  if (ext === 'jpg' || ext === 'jpeg') return hex.startsWith('FFD8FF') ? 'CLEAN' : 'REJECTED';
  if (ext === 'dwg') return ascii.startsWith('AC10') ? 'CLEAN' : 'REJECTED';
  return 'REJECTED';
};

const makeRef = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`;

export const csvCell = (v: unknown): string => {
  let s = String(v ?? '');
  if (/^[\s]*[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export const buildBoqCsv = (project: Record<string, unknown>, ref: string): string => {
  const rooms = Array.isArray(project.rooms)
    ? (project.rooms as Array<Record<string, unknown>>)
    : [];
  const equipment = Array.isArray(project.equipment)
    ? (project.equipment as Array<Record<string, unknown>>).filter(
        (e) => e?.selected === true && Number(e?.qty) > 0
      )
    : [];
  const location = [project.city, project.state].filter(Boolean).join(', ');
  const rows: unknown[][] = [
    ['ENSIS – DRAFT BOQ', 'Indicative quantities; pricing pending'],
    ['Project', project.project || 'Untitled'],
    ['Reference', ref],
    ['Facility', project.type || ''],
    ['Location', location],
    ['Floor area (sq ft)', project.areaSqft || ''],
    ['Scope', project.scope || ''],
    ['Tier', project.tier || ''],
    ['Timeline', project.timeline || ''],
    [],
    ['Equipment / furniture', 'Quantity', 'Unit', 'Finish / variant', 'Rate', 'Amount'],
    ...equipment.map((e) => [e.name, e.qty, e.unit, e.variant, 'Pending', 'Pending']),
    [],
    ['Room / space', 'Rooms', 'Area per room (sq ft)', 'Total (sq ft)'],
    ...rooms.map((r) => [r.id, r.qty, r.area, (Number(r.qty) || 0) * (Number(r.area) || 0)]),
    ['Support and circulation', '', '', project.supportTotal || 0],
    [],
    ['Pricing', 'Pending ENSIS quotation'],
  ];
  return `\ufeff${rows.map((r) => r.map(csvCell).join(',')).join('\r\n')}`;
};

export const getPublicConfig = async () => {
  const cfg = await repo.getOrCreateConfig();
  return {
    policyVersion: cfg.policyVersion,
    abhyangaMinSqft: cfg.abhyangaMinSqft,
    draftRetentionDays: cfg.draftRetentionDays,
    equipmentMappings: cfg.equipmentMappings,
  };
};

export const getCatalogSuggestions = async (input: {
  rooms?: Array<{ id?: string; qty?: number }>;
  therapies?: string[];
  tier?: string;
  material?: string;
  customFinish?: string;
}) => {
  const cfg = await repo.getOrCreateConfig();
  const roomMap = new Map<string, number>();
  for (const r of input.rooms || []) {
    if (r?.id) roomMap.set(r.id, Number(r.qty) || 0);
  }
  const therapies = Array.isArray(input.therapies) ? input.therapies : [];
  const finish =
    input.material === 'Custom finish' && input.customFinish
      ? input.customFinish
      : input.material || 'Natural teak';

  const qtyByGroup: Record<string, number> = {
    droni: (roomMap.get('Abhyanga') || 0) + (roomMap.get('Shirodhara') || 0),
    shiro: roomMap.get('Shirodhara') || 0,
    steam: roomMap.get('Swedana') || 0,
    furniture: therapies.some((t) => t === 'Consultation' || t === 'Reception') ? 1 : 0,
  };

  const items = cfg.equipmentMappings
    .map((m) => {
      const qty = qtyByGroup[m.groupId] || 0;
      if (qty <= 0) return null;
      return {
        id: m.groupId,
        name: m.groupId === 'droni' && input.tier ? `${m.label} (${input.tier})` : m.label,
        qty,
        unit: m.unit,
        variant: m.groupId === 'droni' ? finish : m.defaultVariant,
        productId: m.productId,
        catalogueStatus: m.catalogueStatus,
      };
    })
    .filter(Boolean);

  return { items };
};

export const createDraft = async (params: {
  project: Record<string, unknown>;
  step: number;
  ownerId: string | null;
  sessionKey: string | null;
}) => {
  const cfg = await repo.getOrCreateConfig();
  const draftId = makeRef('ENSIS-PLAN');
  const expiresAt = new Date(Date.now() + cfg.draftRetentionDays * 24 * 60 * 60 * 1000);
  return repo.createDraft({
    draftId,
    ownerId: params.ownerId,
    sessionKey: params.sessionKey,
    version: 1,
    step: Math.min(4, Math.max(1, Number(params.step) || 1)),
    project: params.project || {},
    attachments: [],
    expiresAt,
  });
};

export interface DraftCallerIdentity {
  ownerId: string | null;
  sessionKey: string | null;
}

const assertDraftAccess = (
  draft: { ownerId: string | null; sessionKey: string | null },
  caller?: DraftCallerIdentity
) => {
  if (!caller) return;
  if (!draft.ownerId && !draft.sessionKey) return;
  const ownerOk = Boolean(draft.ownerId && caller.ownerId && draft.ownerId === caller.ownerId);
  const sessionOk = Boolean(
    draft.sessionKey && caller.sessionKey && draft.sessionKey === caller.sessionKey
  );
  if (!ownerOk && !sessionOk) {
    throw new AppError(403, 'Forbidden: you do not own this draft');
  }
};

export const getDraft = async (draftId: string, caller?: DraftCallerIdentity) => {
  const draft = await repo.findDraftById(draftId);
  if (!draft) throw new AppError(404, 'Draft not found');
  assertDraftAccess(draft, caller);
  return draft;
};

export const updateDraft = async (
  draftId: string,
  expectedVersion: number | null,
  patch: { project?: Record<string, unknown>; step?: number },
  caller?: DraftCallerIdentity
) => {
  const draft = await repo.findDraftById(draftId);
  if (!draft) throw new AppError(404, 'Draft not found');
  assertDraftAccess(draft, caller);
  if (expectedVersion !== null && draft.version !== expectedVersion) {
    throw new AppError(409, 'Draft version conflict — reload latest draft and retry');
  }
  if (patch.project && typeof patch.project === 'object') draft.project = patch.project;
  if (typeof patch.step === 'number') draft.step = Math.min(4, Math.max(1, patch.step));
  draft.version += 1;
  return draft.save();
};

export const removeDraft = async (
  draftId: string,
  expectedVersion: number | null,
  caller?: DraftCallerIdentity
) => {
  const draft = await repo.findDraftById(draftId);
  if (!draft) throw new AppError(404, 'Draft not found');
  assertDraftAccess(draft, caller);
  if (expectedVersion !== null && draft.version !== expectedVersion) {
    throw new AppError(409, 'Draft version conflict');
  }
  await repo.deleteDraftById(draftId);
};

export const attachFileMetadata = async (
  draftId: string,
  file: { originalName: string; mimeType: string; size: number; buffer?: Buffer; ip?: string }
) => {
  const draft = await repo.findDraftById(draftId);
  if (!draft) throw new AppError(404, 'Draft not found');
  const scanState = file.buffer
    ? verifyFileMagicBytes(file.buffer, file.originalName)
    : ('QUARANTINED' as const);
  let privateFileId: string | null = null;
  if (file.buffer && scanState === 'CLEAN') {
    const saved = await savePrivateFile(file.buffer, file.originalName, 'document', file.ip);
    privateFileId = saved.fileId;
  }
  const attachment = {
    attachmentId: makeRef('ATT'),
    privateFileId,
    originalName: file.originalName.slice(0, 240),
    mimeType: file.mimeType.slice(0, 120),
    size: file.size,
    scanState,
    uploadedAt: new Date(),
  };
  draft.attachments.push(attachment);
  draft.version += 1;
  await draft.save();
  return attachment;
};

export const removeAttachment = async (draftId: string, attachmentId: string) => {
  const draft = await repo.findDraftById(draftId);
  if (!draft) throw new AppError(404, 'Draft not found');
  const before = draft.attachments.length;
  draft.attachments = draft.attachments.filter((a) => a.attachmentId !== attachmentId);
  if (draft.attachments.length === before) throw new AppError(404, 'Attachment not found');
  draft.version += 1;
  await draft.save();
};

export const submitRequest = async (params: {
  idempotencyKey: string;
  intent: PlannerRequestIntent;
  draftId?: string | null;
  project: Record<string, unknown>;
  contact: Record<string, unknown>;
  consent: Record<string, unknown>;
}) => {
  const existing = await repo.findRequestByIdempotencyKey(params.idempotencyKey);
  if (existing) return { request: existing, duplicate: true };

  const cfg = await repo.getOrCreateConfig();
  const { errors: contactErrs, phoneE164 } = validateContactPayload(
    params.contact,
    params.consent
  );
  const projectErrs =
    params.intent === 'BOQ'
      ? validateFullProjectPayload(params.project, cfg.abhyangaMinSqft)
      : [];
  const allErrors = [...contactErrs, ...projectErrs];
  if (allErrors.length) {
    throw new AppError(422, allErrors.join(' | '));
  }

  const request = await repo.createRequest({
    requestId: makeRef('ENSIS-REQ'),
    draftId: params.draftId || null,
    idempotencyKey: params.idempotencyKey,
    intent: params.intent,
    state: 'REQUESTED',
    contact: {
      name: String(params.contact.name).trim(),
      email: String(params.contact.email).trim().toLowerCase(),
      code: String(params.contact.code || '+91').trim(),
      mobile: String(params.contact.mobile).trim(),
      phoneE164,
      city: String(params.contact.city).trim(),
      region: String(params.contact.region).trim(),
      method: String(params.contact.method || '').trim(),
      time: String(params.contact.time || '').trim(),
      notes: String(params.contact.notes || '').trim(),
    },
    consent: {
      accepted: true,
      policyVersion: String(params.consent.policyVersion || cfg.policyVersion),
      capturedAt: new Date(),
    },
    project: params.project || {},
    receivedAt: new Date(),
  });

  const isBoq = params.intent === 'BOQ';
  // Mirror into existing Leads CRM (deduplicated by eventAttribution = requestId)
  try {
    const existingLead = await LeadModel.findOne({ eventAttribution: request.requestId });
    if (existingLead) {
      request.crmLeadId = existingLead._id.toString();
    } else {
      const nameParts = request.contact.name.split(/\s+/);
      const firstName = nameParts[0] || request.contact.name;
      const lastName = nameParts.slice(1).join(' ');
      const createdLead = await LeadModel.create({
        firstName,
        lastName,
        companyName: String(params.project?.project || 'Individual'),
        email: request.contact.email,
        phone: request.contact.mobile,
        phoneCode: request.contact.code || '+91',
        leadSource: 'Project Planner',
        eventAttribution: request.requestId,
        area: params.project?.areaSqft ? `${params.project.areaSqft} sq ft` : '',
        budget: String(params.project?.budget || ''),
        expectedStart: String(params.project?.opening || ''),
        requirementBrief: `${params.intent} | ${String(params.project?.type || '')} | ${String(params.project?.scope || '')} | Tier: ${String(params.project?.tier || '')}`,
        city: request.contact.city,
        state: request.contact.region,
        country: 'India',
        followUpMethod: request.contact.method || '',
        leadNotes: request.contact.notes || '',
      });
      request.crmLeadId = createdLead._id.toString();
    }
  } catch (err) {
    console.error('[Planner CRM Lead Sync]', (err as Error).message);
  }

  const notifyStatus = await notifyPlannerEvent({
    emailKey: isBoq ? 'EM03' : 'EM02',
    waKey: isBoq ? 'WA03' : 'WA02',
    toEmail: request.contact.email,
    toPhone: request.contact.phoneE164,
    internalEmail: process.env.PLANNER_OPS_EMAIL || process.env.ADMIN_EMAIL,
    vars: {
      customer_name: request.contact.name,
      request_id: request.requestId,
      project_name: String(params.project?.project || 'Your Wellness Project'),
      project_type: String(params.project?.type || '—'),
      project_location: [params.project?.city, params.project?.state].filter(Boolean).join(', ') || '—',
      project_area: params.project?.areaSqft ? `${params.project.areaSqft} sq ft` : '—',
      treatment_rooms: String(params.project?.roomCount ?? '—'),
      setup_tier: String(params.project?.tier || '—'),
      office_contact: '+91 98102 42841',
      lead_source: 'ENSIS Website / Project Planner',
      advisor_name: 'Team ENSIS',
      crm_record_url: `${process.env.ADMIN_URL || 'http://localhost:3001'}/project-planner/${request.requestId}`,
    },
  });
  request.notifications = {
    ...notifyStatus,
    retryCount: 0,
    lastAttemptAt: new Date(),
  };
  await request.save();

  return { request, duplicate: false };
};

export const updateAdminRequestStatus = async (
  requestId: string,
  patch: {
    state?: PlannerRequestState;
    assignedTo?: string | null;
    note?: string;
    actor: string;
  }
) => {
  const reqDoc = await repo.findRequestById(requestId);
  if (!reqDoc) throw new AppError(404, 'Planner request not found');
  if (patch.state) {
    if (!REQUEST_STATES.includes(patch.state)) {
      throw new AppError(422, 'Invalid request state');
    }
    reqDoc.state = patch.state;
  }
  if (patch.assignedTo !== undefined) {
    reqDoc.assignedTo = patch.assignedTo ? String(patch.assignedTo).trim() : null;
  }
  if (patch.note?.trim()) {
    reqDoc.adminNotes.push({
      text: patch.note.trim().slice(0, 2000),
      addedBy: patch.actor || 'Admin',
      addedAt: new Date(),
    });
  }
  const saved = await reqDoc.save();
  const statusMap: Partial<Record<PlannerRequestState, { email: 'EM04' | 'EM06' | 'EM10'; wa: 'WA04' | 'WA06' | 'WA08' }>> = {
    REVIEW: { email: 'EM04', wa: 'WA04' },
    QUOTED: { email: 'EM06', wa: 'WA06' },
    CLOSED: { email: 'EM10', wa: 'WA08' },
  };
  const keys = patch.state ? statusMap[patch.state] : undefined;
  if (keys) {
    void notifyPlannerEvent({
      emailKey: keys.email,
      waKey: keys.wa,
      toEmail: saved.contact.email,
      toPhone: saved.contact.phoneE164,
      vars: {
        customer_name: saved.contact.name,
        request_id: saved.requestId,
        project_name: String((saved.project as Record<string, unknown>)?.project || 'Your Wellness Project'),
        clarification_needed: patch.note || 'Please share updated project details.',
        advisor_name: saved.assignedTo || 'Team ENSIS',
        advisor_phone: '+91 98102 42841',
        quote_url: `${process.env.ADMIN_URL || 'https://ensis.in'}/project-planner`,
        quote_valid_until: '15 days from issue',
      },
    });
  }
  return saved;
};

export const retryRequestNotifications = async (requestId: string) => {
  const reqDoc = await repo.findRequestById(requestId);
  if (!reqDoc) throw new AppError(404, 'Planner request not found');
  const isBoq = reqDoc.intent === 'BOQ';
  const project = (reqDoc.project || {}) as Record<string, unknown>;
  const notifyStatus = await notifyPlannerEvent({
    emailKey: isBoq ? 'EM03' : 'EM02',
    waKey: isBoq ? 'WA03' : 'WA02',
    toEmail: reqDoc.contact.email,
    toPhone: reqDoc.contact.phoneE164,
    internalEmail: process.env.PLANNER_OPS_EMAIL || process.env.ADMIN_EMAIL,
    vars: {
      customer_name: reqDoc.contact.name,
      request_id: reqDoc.requestId,
      project_name: String(project.project || 'Your Wellness Project'),
      project_type: String(project.type || '—'),
      project_location: [project.city, project.state].filter(Boolean).join(', ') || '—',
      project_area: project.areaSqft ? `${project.areaSqft} sq ft` : '—',
      treatment_rooms: String(project.roomCount ?? '—'),
      setup_tier: String(project.tier || '—'),
      office_contact: '+91 98102 42841',
      lead_source: 'ENSIS Website / Project Planner',
      advisor_name: reqDoc.assignedTo || 'Team ENSIS',
      crm_record_url: `${process.env.ADMIN_URL || 'http://localhost:3001'}/project-planner/${reqDoc.requestId}`,
    },
  });
  reqDoc.notifications = {
    emailSent: reqDoc.notifications?.emailSent || notifyStatus.emailSent,
    waSent: reqDoc.notifications?.waSent || notifyStatus.waSent,
    internalSent: reqDoc.notifications?.internalSent || notifyStatus.internalSent,
    retryCount: (reqDoc.notifications?.retryCount || 0) + 1,
    lastAttemptAt: new Date(),
  };
  return reqDoc.save();
};
