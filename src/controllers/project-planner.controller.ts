import { Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { asyncHandler } from '../utils/async-handler';
import { successResponse, errorResponse } from '../utils/api-response';
import * as service from '../services/project-planner.service';
import * as repo from '../repositories/project-planner.repository';
import { ALLOWED_UPLOAD_EXT, MAX_UPLOAD_BYTES } from '../validators/project-planner.validator';
import {
  PlannerRequestIntent,
  PlannerRequestState,
} from '../models/project-planner-request.model';

const parseIfMatch = (req: Request): number | null => {
  const raw = req.headers['if-match'];
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.replace(/["'W/]/g, '').trim();
  const n = Number(cleaned);
  return Number.isInteger(n) && n >= 1 ? n : null;
};

export const getConfig = asyncHandler(async (_req: Request, res: Response) => {
  const config = await service.getPublicConfig();
  successResponse(res, config, 'Project planner config retrieved');
});

export const suggestCatalog = asyncHandler(async (req: Request, res: Response) => {
  const result = await service.getCatalogSuggestions(req.body || {});
  successResponse(res, result, 'Catalog suggestions generated');
});

const getCallerIdentity = (req: Request) => ({
  ownerId: ((req as any).user?.id || (req as any).user?._id?.toString() || null) as string | null,
  sessionKey:
    typeof req.headers['x-session-key'] === 'string' && req.headers['x-session-key'].trim()
      ? req.headers['x-session-key'].trim().slice(0, 120)
      : null,
});

export const createDraft = asyncHandler(async (req: Request, res: Response) => {
  const { ownerId, sessionKey } = getCallerIdentity(req);
  const draft = await service.createDraft({
    project: req.body?.project || {},
    step: Number(req.body?.step) || 1,
    ownerId,
    sessionKey,
  });
  res.setHeader('ETag', `"${draft.version}"`);
  successResponse(res, draft, 'Draft created', 201);
});

export const getDraft = asyncHandler(async (req: Request, res: Response) => {
  const draft = await service.getDraft(req.params.draftId, getCallerIdentity(req));
  res.setHeader('ETag', `"${draft.version}"`);
  successResponse(res, draft, 'Draft retrieved');
});

export const updateDraft = asyncHandler(async (req: Request, res: Response) => {
  const draft = await service.updateDraft(
    req.params.draftId,
    parseIfMatch(req),
    {
      project: req.body?.project,
      step: typeof req.body?.step === 'number' ? req.body.step : undefined,
    },
    getCallerIdentity(req)
  );
  res.setHeader('ETag', `"${draft.version}"`);
  successResponse(res, draft, 'Draft updated');
});

export const deleteDraft = asyncHandler(async (req: Request, res: Response) => {
  await service.removeDraft(req.params.draftId, parseIfMatch(req), getCallerIdentity(req));
  res.status(204).end();
});

export const uploadAttachment = asyncHandler(async (req: Request, res: Response) => {
  const file = (req as any).file as Express.Multer.File | undefined;
  if (!file) {
    errorResponse(res, 'Floor-plan file is required', 400);
    return;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    errorResponse(res, 'File exceeds 20 MB limit', 413);
    return;
  }
  if (!ALLOWED_UPLOAD_EXT.test(file.originalname)) {
    errorResponse(res, 'Only PDF, DWG, PNG, JPG/JPEG files are allowed', 415);
    return;
  }
  const attachment = await service.attachFileMetadata(req.params.draftId, {
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    buffer: file.buffer,
    ip: req.ip,
  });
  successResponse(
    res,
    attachment,
    attachment.scanState === 'CLEAN'
      ? 'Attachment verified and stored privately'
      : 'Attachment rejected: invalid file signature',
    attachment.scanState === 'CLEAN' ? 201 : 415
  );
});

export const deleteAttachment = asyncHandler(async (req: Request, res: Response) => {
  await service.removeAttachment(req.params.draftId, req.params.attachmentId);
  res.status(204).end();
});

export const downloadDraftBoqCsv = asyncHandler(async (req: Request, res: Response) => {
  const draft = await service.getDraft(req.params.draftId, getCallerIdentity(req));
  const csv = service.buildBoqCsv(draft.project, draft.draftId);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="ENSIS_Draft_BOQ_${draft.draftId}.csv"`
  );
  res.status(200).send(csv);
});

export const submitRequest = asyncHandler(async (req: Request, res: Response) => {
  const headerKey = req.headers['idempotency-key'];
  const idempotencyKey =
    typeof headerKey === 'string' && headerKey.trim()
      ? headerKey.trim().slice(0, 160)
      : randomUUID();
  const intent = String(req.body?.intent || 'CONSULTATION').toUpperCase() as PlannerRequestIntent;
  if (!['CONSULTATION', 'BOQ'].includes(intent)) {
    errorResponse(res, 'Intent must be CONSULTATION or BOQ', 422);
    return;
  }
  const { request, duplicate } = await service.submitRequest({
    idempotencyKey,
    intent,
    draftId: req.body?.draftId || null,
    project: req.body?.project || {},
    contact: req.body?.contact || {},
    consent: req.body?.consent || {},
  });
  successResponse(
    res,
    {
      requestId: request.requestId,
      intent: request.intent,
      state: request.state,
      receivedAt: request.receivedAt,
      duplicate,
    },
    duplicate ? 'Request already received' : 'Request submitted',
    duplicate ? 200 : 201
  );
});

// ─── Admin Handlers ──────────────────────────────────────────────────────────

export const adminListRequests = asyncHandler(async (req: Request, res: Response) => {
  const intentRaw = String(req.query.intent || '').toUpperCase();
  const stateRaw = String(req.query.state || '').toUpperCase();
  const result = await repo.listRequests({
    intent: ['CONSULTATION', 'BOQ'].includes(intentRaw)
      ? (intentRaw as PlannerRequestIntent)
      : undefined,
    state: ['REQUESTED', 'ASSIGNED', 'REVIEW', 'QUOTED', 'CLOSED'].includes(stateRaw)
      ? (stateRaw as PlannerRequestState)
      : undefined,
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
  });
  successResponse(res, result, 'Planner requests retrieved');
});

export const adminGetRequest = asyncHandler(async (req: Request, res: Response) => {
  const doc = await repo.findRequestById(req.params.requestId);
  if (!doc) {
    errorResponse(res, 'Planner request not found', 404);
    return;
  }
  successResponse(res, doc, 'Planner request retrieved');
});

export const adminDownloadRequestBoqCsv = asyncHandler(async (req: Request, res: Response) => {
  const doc = await repo.findRequestById(req.params.requestId);
  if (!doc) {
    errorResponse(res, 'Planner request not found', 404);
    return;
  }
  const csv = service.buildBoqCsv(doc.project, doc.requestId);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="ENSIS_BOQ_${doc.requestId}.csv"`
  );
  res.status(200).send(csv);
});

export const adminUpdateRequestStatus = asyncHandler(async (req: Request, res: Response) => {
  const actor =
    (req as any).user?.name || (req as any).user?.email || 'Admin';
  const updated = await service.updateAdminRequestStatus(req.params.requestId, {
    state: req.body?.state,
    assignedTo: req.body?.assignedTo,
    note: req.body?.note,
    actor,
  });
  successResponse(res, updated, 'Planner request updated');
});

export const adminRetryNotifications = asyncHandler(async (req: Request, res: Response) => {
  const updated = await service.retryRequestNotifications(req.params.requestId);
  successResponse(res, updated, 'Notifications retried');
});

export const adminListDrafts = asyncHandler(async (req: Request, res: Response) => {
  const result = await repo.listDrafts(
    Number(req.query.page) || 1,
    Number(req.query.limit) || 20
  );
  successResponse(res, result, 'Planner drafts retrieved');
});

export const adminGetConfig = asyncHandler(async (_req: Request, res: Response) => {
  const config = await repo.getOrCreateConfig();
  successResponse(res, config, 'Planner config retrieved');
});

export const adminUpdateConfig = asyncHandler(async (req: Request, res: Response) => {
  const actor =
    (req as any).user?.name || (req as any).user?.email || 'Admin';
  const config = await repo.updateConfig({
    policyVersion: req.body?.policyVersion,
    abhyangaMinSqft:
      typeof req.body?.abhyangaMinSqft === 'number'
        ? req.body.abhyangaMinSqft
        : undefined,
    draftRetentionDays:
      typeof req.body?.draftRetentionDays === 'number'
        ? req.body.draftRetentionDays
        : undefined,
    equipmentMappings: Array.isArray(req.body?.equipmentMappings)
      ? req.body.equipmentMappings
      : undefined,
    updatedBy: actor,
  });
  successResponse(res, config, 'Planner config updated');
});
