import { Router } from 'express';
import { successResponse } from '../../../utils/api-response';
import { containsOption, optionMatch, readQuery, textMatch } from '../crm-filters';
import { CrmAttendanceModel, CrmLeaveRequestModel, CrmOfficeRequestModel } from '../../../models/crm/crm-team.model';
import { ensureTeamSeeded } from '../crm-operations.service';
import { DEFAULT_TEAM_MEMBERS_SEED } from '../operations-seed.data';

export const crmTeamRouter = Router();

const teamOverview = {
  kpis: { present: 42, total: 46, rate: 91, onLeave: 2, absent: 2, officeRequests: 4 },
  totalMembers: 46,
  members: [],
  officeRequests: [],
  attendance: { rate: 91, present: 42, onLeave: 2, absent: 2, total: 46, updatedAt: '10:00 AM, Today' },
  pendingDecisions: [
    { key: 'leave', title: '2 leave requests', subtitle: 'Pending approval' },
    { key: 'equipment', title: '1 equipment request', subtitle: 'Pending approval' },
    { key: 'maintenance', title: '1 maintenance request', subtitle: 'Pending approval' },
  ],
};

crmTeamRouter.get('/overview', async (req, res) => {
  await ensureTeamSeeded();
  const q = readQuery(req, 'q', 'department', 'role', 'attendance', 'period');

  const members = DEFAULT_TEAM_MEMBERS_SEED;
  const officeRequests = await CrmOfficeRequestModel.find({ isDeleted: { $ne: true } }).lean();
  const leaveRequests = await CrmLeaveRequestModel.find({ isDeleted: { $ne: true } }).lean();

  const memberList = members.filter(
    (member: any) =>
      textMatch(q, member.name, member.role, member.department, member.reportsTo) &&
      optionMatch(member.department, q.department) &&
      containsOption(member.role, q.role) &&
      optionMatch(member.attendance.label, q.attendance),
  );

  const officeRequestList = officeRequests.map((request: any) => ({
    id: request.id,
    type: request.type || 'Equipment Request',
    description: request.subject || '',
    raisedBy: request.raisedBy || '',
    status: request.status === 'Assigned' || request.status === 'Closed'
      ? { label: request.status, tone: 'success' }
      : { label: request.status || 'Review pending', tone: 'accent' },
    due: request.due || '',
  }));

  const pendingDecisions = [
    { key: 'leave', title: `${leaveRequests.filter((l: any) => l.status === 'Pending Approval').length} leave requests`, subtitle: 'Pending approval' },
    { key: 'equipment', title: `${officeRequests.filter((o: any) => !['Assigned', 'Closed'].includes(o.status)).length} equipment request`, subtitle: 'Pending approval' },
  ];

  successResponse(res, { ...teamOverview, members: memberList, officeRequests: officeRequestList, pendingDecisions }, 'Team overview retrieved');
});

crmTeamRouter.get('/members/:id', (req, res) => {
  const member = {
    id: req.params.id,
    name: 'Amit Kumar',
    role: 'Production Executive',
    department: 'Production',
    location: 'Ghaziabad',
    roleType: 'Staff',
    recordScope: 'Own',
    status: 'Active',
    reportsTo: 'Rajesh Kumar',
    assignedBy: 'Vijay Sharma',
    phone: '+91 98765 00010',
    email: 'amit.kumar@ensis.in',
    work: { assigned: 12, completed: 9, inProgress: 2, blocked: 1 },
    currentWork: [
      { job: 'JB0090', description: 'Equipment package assembly for SO0090', status: 'In Progress', assignedOn: '17 Nov 2026', due: '23 Nov 2026' },
    ],
    attendance: { scheduled: 13, present: 12, absent: 1 },
    leaves: [],
    documents: [],
    access: { role: 'Staff', modules: ['My Work', 'Production & Dispatch', 'Inventory (view)'] },
  };
  successResponse(res, member, 'Member details retrieved');
});

crmTeamRouter.get('/attendance', async (req, res) => {
  const date = (req.query.date as string) || new Date().toISOString().slice(0, 10);
  await ensureTeamSeeded(date);
  const doc: any = await CrmAttendanceModel.findOne({ date }).lean();
  if (!doc) {
    return successResponse(res, { date, teamSize: 0, summary: { present: 0, leave: 0, absent: 0 }, rows: [] }, 'Attendance retrieved');
  }
  const rows = Array.isArray(doc.rows) ? doc.rows : [];
  const summary = doc.summary || { present: rows.filter((r: any) => r.status === 'Present').length, leave: rows.filter((r: any) => r.status === 'Leave').length, absent: rows.filter((r: any) => r.status === 'Absent').length };
  successResponse(res, { date: doc.date, teamSize: doc.teamSize || rows.length, summary, rows }, 'Attendance retrieved');
});

crmTeamRouter.get('/leave-requests', async (req, res) => {
  await ensureTeamSeeded();
  const q = readQuery(req, 'q', 'status', 'department');
  const filter: Record<string, any> = { isDeleted: { $ne: true } };
  if (q.status) filter.status = q.status;
  if (q.department) filter.department = q.department;
  const leaves = await CrmLeaveRequestModel.find(filter).sort({ appliedOn: -1 }).lean();
  const items = leaves.filter(
    (l: any) => textMatch(q, l.staffName, l.category, l.reason, l.department),
  );
  successResponse(res, { items, total: items.length }, 'Leave requests retrieved');
});

crmTeamRouter.post('/leave-requests', async (req, res) => {
  try {
    await ensureTeamSeeded();
    const body = req.body || {};
    const startDate = String(body.startDate || '').trim();
    const endDate = String(body.endDate || startDate).trim();
    const category = String(body.category || '').trim();
    const reason = String(body.reason || '').trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      return res.status(400).json({ success: false, message: 'Start date is required (YYYY-MM-DD).' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(endDate) || endDate < startDate) {
      return res.status(400).json({ success: false, message: 'End date must be on or after the start date.' });
    }
    if (!category) return res.status(400).json({ success: false, message: 'Leave category is required.' });
    if (reason.length < 5) return res.status(400).json({ success: false, message: 'Reason must be at least 5 characters.' });

    const days = Math.max(1, Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86400000) + 1);
    const fmtDay = (iso: string) =>
      new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
    const fmtShort = (iso: string) =>
      new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' });
    const period = startDate === endDate ? fmtDay(startDate) : `${fmtShort(startDate)} – ${fmtDay(endDate)}`;

    const actor: any = (req as any).crmActor || {};
    const year = new Date().getFullYear();
    const count = await CrmLeaveRequestModel.countDocuments({ id: new RegExp(`^LV-${year}-`) });
    const id = `LV-${year}-${String(count + 35).padStart(4, '0')}`;

    const created = await CrmLeaveRequestModel.findOneAndUpdate(
      { id },
      {
        id,
        userId: actor.id || undefined,
        staffId: actor.id || 'ST-1000',
        staffName: actor.name || 'CRM User',
        department: String(body.department || 'General'),
        reportingManager: String(body.reportingManager || 'Vijay Sharma'),
        period,
        startDate,
        endDate,
        days,
        balanceBefore: Number(body.balanceBefore ?? 14),
        balanceAfter: Number(body.balanceBefore ?? 14) - days,
        category,
        reason,
        status: 'Pending Approval',
        appliedOn: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        isDeleted: false,
      },
      { upsert: true, new: true },
    ).lean();

    return successResponse(res, created, 'Leave request submitted for approval');
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to submit leave request' });
  }
});

crmTeamRouter.get('/leave-requests/:id', async (req, res) => {
  await ensureTeamSeeded();
  const leave: any = await CrmLeaveRequestModel.findOne({ id: req.params.id }).lean();
  if (leave) {
    return successResponse(res, leave, 'Leave request retrieved');
  }
  const leaveMock = {
    id: req.params.id,
    staffId: 'ST-1003',
    staffName: 'Amit Mehta',
    department: 'Projects',
    period: '20 Nov – 21 Nov 2026',
    days: 2,
    category: 'Casual Leave',
    reason: 'Family function in home town',
    status: 'Pending Approval',
    appliedOn: '16 Nov 2026',
  };
  successResponse(res, leaveMock, 'Leave request retrieved');
});

export default crmTeamRouter;
