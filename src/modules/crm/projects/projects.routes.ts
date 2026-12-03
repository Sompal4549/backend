import { Router } from 'express';
import { CrmProjectModel, CrmSiteVisitModel } from '../../../models/crm/crm-project.model';
import { successResponse } from '../../../utils/api-response';
import { inPeriod, optionMatch, readQuery, textMatch } from '../crm-filters';
import { ensureProjectsSeeded } from '../crm-operations.service';

export const crmProjectsRouter = Router();

function statusPill(label: string) {
  if (/risk|delay/i.test(label)) return { label, tone: 'danger', icon: 'warning' };
  if (/pending|review|draft/i.test(label)) return { label, tone: 'warning', icon: 'clock' };
  return { label: label || 'On track', tone: 'success', icon: 'check' };
}

crmProjectsRouter.get('/overview', async (req, res) => {
  await ensureProjectsSeeded();
  const docs = await CrmProjectModel.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).lean();
  const visitDocs = await CrmSiteVisitModel.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).lean();

  const mappedProjects = docs.map((p: any) => ({
    id: p.id,
    name: p.name,
    client: p.client,
    city: p.site || 'Delhi NCR',
    type: p.type || 'Turnkey',
    manager: p.manager || 'Sandeep Kumar',
    stage: { label: p.stageLabel || 'Execution', tone: p.stageTone || 'info' },
    progress: Number(p.progress || 0),
    nextMilestone: { date: p.nextMilestone || '17 Dec 2026', label: p.nextMilestoneLabel || 'Milestone' },
    status: statusPill(p.status),
  }));

  const milestones = docs.flatMap((p: any) =>
    (p.milestones || []).map((m: any) => ({
      projectId: p.id,
      milestone: m.name,
      owner: m.owner || p.manager,
      due: m.due || '',
      status: statusPill(m.status || 'Pending'),
    }))
  );

  const risks = docs.flatMap((p: any) =>
    (p.risks || []).map((r: any) => ({
      risk: r.risk,
      projectId: p.id,
      owner: r.owner || p.manager,
      targetDate: r.targetDate || '',
      severity: r.severity || { label: 'High', tone: 'danger', icon: 'warning' },
    }))
  );

  const siteActions = visitDocs.map((v: any, idx: number) => ({
    id: `sa-${idx + 1}`,
    ref: v.id,
    label: v.purpose || 'Site visit',
    projectId: v.projectId,
    client: v.client,
    city: v.location,
    date: v.visitDate,
    time: v.time || '11:00 AM',
    status: v.status === 'Scheduled' ? { label: 'Scheduled', tone: 'success', icon: 'check' } : { label: v.status || 'Pending', tone: 'warning', icon: 'clock' },
  }));

  const q = readQuery(req, 'q', 'type', 'manager', 'stage', 'period');
  const projects = mappedProjects.filter(
    (project) =>
      textMatch(q, project.id, project.name, project.client, project.city) &&
      optionMatch(project.type, q.type) &&
      optionMatch(project.manager, q.manager) &&
      optionMatch(project.stage.label, q.stage) &&
      inPeriod(project.nextMilestone.date, q.period)
  );
  const visible = new Set(projects.map((p) => p.id));

  const kpis = {
    active: docs.length,
    activeChange: `+${Math.min(2, docs.length)}`,
    atRisk: docs.filter((p: any) => /risk/i.test(p.status)).length,
    atRiskChange: '+1',
    siteVisitsDue: visitDocs.filter((v: any) => v.status !== 'Completed').length,
    awaitingHandover: docs.filter((p: any) => /pending|handover/i.test(p.status)).length,
  };

  successResponse(
    res,
    {
      kpis,
      projects,
      milestones: milestones.filter((m) => visible.has(m.projectId) && inPeriod(m.due, q.period)),
      risks: risks.filter((r) => visible.has(r.projectId) && inPeriod(r.targetDate, q.period)),
      siteActions: siteActions.filter((a) => visible.has(a.projectId) && inPeriod(a.date, q.period)),
    },
    'Projects overview retrieved'
  );
});

crmProjectsRouter.post('/', async (req, res) => {
  await ensureProjectsSeeded();
  const body = req.body || {};
  const id = body.id || `PJ-2026-${Math.floor(Math.random() * 800 + 100)}`;
  const created = await CrmProjectModel.findOneAndUpdate(
    { id },
    { ...body, id, isDeleted: false },
    { upsert: true, new: true }
  );
  successResponse(res, created, 'Project saved', 201);
});

crmProjectsRouter.put('/:id', async (req, res) => {
  await ensureProjectsSeeded();
  const updated = await CrmProjectModel.findOneAndUpdate(
    { id: req.params.id },
    { ...req.body, id: req.params.id },
    { new: true }
  );
  if (!updated) return res.status(404).json({ success: false, message: 'Project not found' });
  successResponse(res, updated, 'Project updated');
});

crmProjectsRouter.get('/new', (_req, res) => {
  successResponse(
    res,
    {
      id: `PJ-2026-${Math.floor(Math.random() * 800 + 100)}`,
      name: '',
      status: 'On track',
      client: '',
      contractValue: 0,
      billed: 0,
      manager: 'Sandeep Kumar',
      site: '',
      progress: 0,
      type: 'Turnkey',
      start: new Date().toISOString().slice(0, 10),
      plannedEnd: '',
      milestones: [],
      team: [],
      suppliers: [],
      attachments: [],
    },
    'New project draft'
  );
});

crmProjectsRouter.get('/site-visits/new', (_req, res) => {
  successResponse(
    res,
    {
      id: `SV-2026-${Math.floor(Math.random() * 800 + 100)}`,
      project: 'PJ-0018 / Serene Resort',
      client: 'Serene Resort',
      location: 'Goa',
      visitDate: new Date().toISOString().slice(0, 10),
      engineer: 'Sandeep Kumar',
      status: 'Scheduled',
    },
    'New site visit draft'
  );
});

crmProjectsRouter.get('/:id', async (req, res) => {
  await ensureProjectsSeeded();
  const project = await CrmProjectModel.findOne({ id: req.params.id, isDeleted: { $ne: true } }).lean();
  if (!project) {
    const first = await CrmProjectModel.findOne({ isDeleted: { $ne: true } }).lean();
    return successResponse(res, { ...(first || {}), id: req.params.id }, 'Project retrieved');
  }
  successResponse(res, project, 'Project retrieved');
});

crmProjectsRouter.get('/:id/plan', async (req, res) => {
  await ensureProjectsSeeded();
  const project = await CrmProjectModel.findOne({ id: req.params.id }).lean<any>();
  successResponse(res, { projectId: req.params.id, milestones: project?.milestones || [] }, 'Project plan retrieved');
});

crmProjectsRouter.get('/:id/costs', async (req, res) => {
  await ensureProjectsSeeded();
  const project = await CrmProjectModel.findOne({ id: req.params.id }).lean<any>();
  successResponse(
    res,
    {
      projectId: req.params.id,
      contractValue: project?.contractValue ?? 1800000,
      billed: project?.billed ?? 1224000,
      received: project?.received ?? 1000000,
      expenses: project?.expenses ?? 650000,
      margin: project?.margin ?? '38%',
    },
    'Project costs retrieved'
  );
});

crmProjectsRouter.get('/:id/edit', async (req, res) => {
  await ensureProjectsSeeded();
  const project =
    (await CrmProjectModel.findOne({ id: req.params.id }).lean<any>()) ||
    (await CrmProjectModel.findOne().lean<any>());
  successResponse(
    res,
    {
      id: req.params.id,
      name: project?.name || '',
      type: project?.type || 'Turnkey',
      client: project?.client || '',
      opportunity: project?.opportunity || '',
      site: project?.site || '',
      address: project?.address || '',
      start: project?.start || '2026-09-01',
      target: project?.plannedEnd || '2026-12-25',
      budget: project?.contractValue || 0,
      priority: project?.priority || 'Medium',
      manager: project?.manager || 'Sandeep Kumar',
      assignedBy: project?.assignedBy || 'Vijay',
      sponsor: project?.sponsor || 'Simran',
      scope: Array.isArray(project?.scope) ? project.scope : ['Design', 'MEP', 'Furniture', 'Installation'],
      milestones: project?.milestones || [],
      team: project?.team || [],
      suppliers: project?.suppliers || [],
      attachments: project?.attachments || [],
    },
    'Project edit draft'
  );
});

crmProjectsRouter.get('/:id/handover', async (req, res) => {
  await ensureProjectsSeeded();
  const project = await CrmProjectModel.findOne({ id: req.params.id }).lean<any>();
  if (project?.handover) {
    return successResponse(res, project.handover, 'Project handover retrieved');
  }
  successResponse(
    res,
    {
      projectId: req.params.id,
      client: project?.client || '',
      project: project?.name || '',
      contact: '',
      site: project?.site || '',
      manager: project?.manager || 'Sandeep Kumar',
      status: 'Handover Draft',
      handoverDate: new Date().toISOString().slice(0, 10),
      warrantyStart: '',
      items: [
        { id: 'hi-001', title: 'Verify all deliverables completed', description: '', status: 'Pending', owner: '', date: '', evidence: '' },
        { id: 'hi-002', title: 'Obtain client signoff', description: '', status: 'Pending', owner: '', date: '', evidence: '' },
        { id: 'hi-003', title: 'Transfer warranty documents', description: '', status: 'Pending', owner: '', date: '', evidence: '' },
      ],
      issues: [{ id: 'issue-001', title: 'Outstanding payment', description: '', owner: '', due: '', status: 'Pending' }],
      documents: [],
      notes: '',
      signedBy: '',
    },
    'Project handover draft'
  );
});

export default crmProjectsRouter;
