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
