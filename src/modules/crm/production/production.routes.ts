import { Router } from 'express';
import { CrmDispatchModel, CrmProductionJobModel } from '../../../models/crm/crm-production-job.model';
import { successResponse } from '../../../utils/api-response';
import { generateDocumentNumber } from '../../../utils/document-series.util';
import { inPeriod, optionMatch, readQuery, textMatch } from '../crm-filters';
import { ensureProductionSeeded } from '../crm-operations.service';

export const crmProductionRouter = Router();

crmProductionRouter.get('/overview', async (req, res) => {
  await ensureProductionSeeded();
  const jobDocs = await CrmProductionJobModel.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).lean();
  const dispatches = await CrmDispatchModel.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).lean();

  const allJobs = jobDocs.map((j: any) => ({
    id: j.id,
    salesOrder: j.salesOrder,
    client: j.client,
    product: j.product || j.items?.[0]?.name || 'Production Job',
    owner: j.manager || j.assignee || 'Rajesh Kumar',
    stage: { label: j.stageLabel || 'Assembly', tone: j.stageTone || 'info' },
    progress: Number(j.progress || 0),
    targetDispatch: j.dispatchPlanned || '19 Oct 2026',
    status: { label: j.statusLabel || 'In progress', tone: j.statusTone || 'success', icon: j.statusIcon || 'check' },
  }));

  const q = readQuery(req, 'q', 'owner', 'stage', 'due', 'period');
  const range = q.due && !/^all\b/i.test(q.due) ? q.due : q.period;
  const jobs = allJobs.filter(
    (job) =>
      textMatch(q, job.id, job.salesOrder, job.client, job.product) &&
      optionMatch(job.owner, q.owner) &&
      optionMatch(job.stage.label, q.stage) &&
      inPeriod(job.targetDispatch, range)
  );

  const blockedCount = jobDocs.filter((j: any) => /block/i.test(j.statusLabel)).length;
  const qcPendingCount = jobDocs.filter((j: any) => /qc/i.test(j.statusLabel) || /qc/i.test(j.stageLabel)).length;
  const dispatchDueCount = dispatches.length || 1;

  const focusJob = jobDocs.find((j: any) => j.id === 'JB-0087') || jobDocs[0];
  const jobDetails = {
    id: focusJob?.id || 'JB-0087',
    status: focusJob?.statusLabel || 'In Production',
    salesOrder: focusJob?.salesOrder || 'SO-0087',
    client: focusJob?.client || 'Veda Clinic',
    product: focusJob?.product || 'Therapy Tables',
    targetDispatch: focusJob?.dispatchPlanned || '16 Oct 2026',
    priority: focusJob?.priority || 'High',
    owner: focusJob?.manager || 'Rajesh Kumar',
    notes: focusJob?.note || 'Finishing in progress. QC to be completed before dispatch.',
    steps: [
      { label: 'Materials', state: 'done', note: 'Completed', date: '12 Oct 2026' },
      { label: 'Production', state: 'done', note: 'Completed', date: '14 Oct 2026' },
      { label: 'QC', state: 'active', note: 'In progress' },
      { label: 'Packing', state: 'pending', note: 'Pending' },
      { label: 'Dispatch', state: 'pending', note: 'Pending' },
    ],
    alert: 'QC approval is required before dispatch.',
  };

  successResponse(
    res,
    {
      kpis: [
        { key: 'active', label: 'Active jobs', value: jobDocs.length, change: '+1', direction: 'up', tone: 'success' },
        { key: 'blocked', label: 'Material blocked', value: blockedCount, change: '0', direction: 'down', tone: 'success' },
        { key: 'qc', label: 'Awaiting QC', value: qcPendingCount, change: '+1', direction: 'up', tone: 'danger' },
        { key: 'dispatch', label: 'Dispatches due', value: dispatchDueCount, change: '0', direction: 'up', tone: 'danger' },
      ],
      totalJobs: jobDocs.length,
      jobs,
      jobDetails,
      readiness: [
        { key: 'materials', count: blockedCount, title: 'material shortages', subtitle: 'Items required' },
        { key: 'qc', count: qcPendingCount, title: 'QC reviews', subtitle: 'Awaiting approval' },
        { key: 'dispatch', count: dispatchDueCount, title: 'dispatch approval', subtitle: 'Ready for final approval' },
      ],
      dispatchPlan: dispatches.map((d: any) => ({
        id: d.id,
        client: d.client,
        status: d.status || 'Packed',
        statusNote: d.vehicleNo ? `Vehicle ${d.vehicleNo}` : 'Vehicle pending',
        owner: d.responsible || 'Udit Sharma',
        targetTime: '05:00 PM',
      })),
    },
    'Production overview retrieved'
  );
});

crmProductionRouter.get('/jobs/new', (_req, res) => {
  successResponse(
    res,
    {
      id: generateDocumentNumber('job order', Math.floor(Math.random() * 800 + 100)),
      salesOrder: '',
      client: '',
      source: '',
      orderDate: new Date().toISOString().slice(0, 10),
      orderValue: 0,
      priority: 'Medium',
      workshop: 'Ghaziabad',
      manager: 'Rajesh Kumar',
      assignee: 'Amit Kumar',
      assignedBy: 'Vijay Sharma',
      plannedStart: new Date().toISOString().slice(0, 10),
      qcPlanned: '',
      dispatchPlanned: '',
      operations: ['Cutting', 'Assembly', 'Finishing', 'Test', 'QC'],
      items: [],
      plan: [],
      materials: [],
      note: '',
      attachments: [],
    },
    'New job draft retrieved'
  );
});

crmProductionRouter.get('/jobs/:id', async (req, res) => {
  await ensureProductionSeeded();
  const job = await CrmProductionJobModel.findOne({ id: req.params.id, isDeleted: { $ne: true } }).lean();
  if (!job) {
    const fallback = await CrmProductionJobModel.findOne({ isDeleted: { $ne: true } }).lean();
    return successResponse(res, { ...(fallback || {}), id: req.params.id }, 'Job retrieved');
  }
  successResponse(res, job, 'Job retrieved');
});

crmProductionRouter.get('/jobs/:id/plan', async (req, res) => {
  await ensureProductionSeeded();
  const job = await CrmProductionJobModel.findOne({ id: req.params.id }).lean<any>();
  successResponse(
    res,
    {
      id: req.params.id,
      salesOrder: job?.salesOrder || 'SO0090',
      client: job?.client || 'Aarogya Ayurveda',
      manager: job?.manager || 'Rajesh Kumar',
      assignee: job?.assignee || 'Amit Kumar',
      assignedBy: job?.assignedBy || 'Vijay Sharma',
      start: job?.plannedStart || '2026-11-17',
      targetEnd: job?.dispatchPlanned || '2026-11-23',
      status: job?.statusLabel || 'Planned',
      progress: job?.progress ?? 45,
      products: (job?.items || []).map((i: any) => ({ name: i.name, qty: i.qty })),
      timeline: job?.timeline || [
        { stage: 'Materials', detail: 'Plan & arrange', window: '17 Nov – 18 Nov', state: 'current' },
        { stage: 'Production', detail: 'Manufacture & build', window: '19 Nov – 21 Nov', state: 'pending' },
        { stage: 'QC', detail: 'Check & verify', window: '22 Nov 2026', state: 'pending' },
        { stage: 'Dispatch', detail: 'Pack & handover', window: '23 Nov 2026', state: 'pending' },
      ],
      materials: job?.materials || [],
    },
    'Job plan retrieved'
  );
});

crmProductionRouter.get('/jobs/:id/qc', async (req, res) => {
  await ensureProductionSeeded();
  const job = await CrmProductionJobModel.findOne({ id: req.params.id }).lean<any>();
  if (job?.qcReview) {
    return successResponse(res, job.qcReview, 'QC review retrieved');
  }
  successResponse(
    res,
    {
      jobId: req.params.id,
      salesOrder: job?.salesOrder || 'SO0090',
      client: job?.client || 'Aarogya Ayurveda',
      products: (job?.items || []).map((i: any) => i.name).join(', ') || 'Steam Chamber',
      stage: 'Finished',
      reviewDate: new Date().toISOString().slice(0, 10),
      inspector: job?.manager || 'Rajesh Kumar',
      status: 'In Progress',
      items: (job?.items || []).map((i: any) => ({ name: i.name, qty: i.qty })),
      summary: { expected: 5, accepted: 4, rework: 0, rejected: 0 },
      checks: [
        { id: 'q1', check: 'Dimensions', result: 'Pass', remarks: 'Within tolerance.', evidence: 'DIM-01.jpg' },
        { id: 'q2', check: 'Surface Finish', result: 'Pass', remarks: 'Uniform finish.', evidence: 'FIN-01.jpg' },
        { id: 'q3', check: 'Wiring & Insulation', result: 'Pass', remarks: 'Checked OK.', evidence: 'ELE-01.jpg' },
        { id: 'q4', check: 'Temperature Control', result: 'Pending', remarks: 'Test pending.', evidence: '' },
      ],
      remarks: 'QC in progress.',
      evidence: [],
    },
    'QC review retrieved'
  );
});

crmProductionRouter.get('/dispatches/new', (_req, res) => {
  successResponse(
    res,
    {
      id: `DS-2026-${Math.floor(Math.random() * 800 + 100)}`,
      salesOrder: 'SO-0090',
      jobId: 'JB-0090',
      client: 'Aarogya Ayurveda',
      qcStatus: 'QC Passed',
      unitsReleased: 5,
      dispatchDate: new Date().toISOString().slice(0, 10),
      deliveryExpected: '',
      siteAddress: '',
      contactPerson: '',
      contactNumber: '',
      lines: [],
      transporter: '',
      vehicleNo: '',
      lrNumber: '',
      freight: 0,
      paidBy: 'Company',
      responsible: 'Karan Singh',
      note: '',
      attachments: [],
    },
    'New dispatch draft'
  );
});

export default crmProductionRouter;
