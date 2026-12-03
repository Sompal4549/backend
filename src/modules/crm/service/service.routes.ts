import { Router } from 'express';
import { successResponse } from '../../../utils/api-response';
import { CrmServiceTicketModel } from '../../../models/crm/crm-service-ticket.model';
import { CrmSiteVisitModel } from '../../../models/crm/crm-project.model';
import { ensureServiceSeeded } from '../crm-operations.service';

export const crmServiceRouter = Router();

const serviceOverviewMock = {
  kpis: { open: 4, dueToday: 2, escalated: 1, closedThisMonth: 18, closedChange: '+20%' },
  tickets: [],
  visits: [],
  escalations: [],
  maintenance: [],
};

function formatTicket(t: any) {
  return {
    id: t.id,
    client: t.client,
    equipment: t.equipment,
    issue: t.issue,
    assignedTo: t.owner,
    priority: t.priority ? { label: t.priority, tone: t.priority === 'High' ? 'danger' : 'success', icon: t.priority === 'High' ? 'alert' : 'dot' } : { label: 'Normal', tone: 'success', icon: 'dot' },
    responseDue: {
      label: t.dueLabel || 'Today 5:00 PM',
      overdue: t.overdue || false,
    },
    status: t.status ? { label: t.status, tone: t.statusTone || 'info', icon: 'check' } : { label: 'Open', tone: 'neutral', icon: 'dot' },
    action: 'View',
  };
}

function formatVisit(v: any) {
  return {
    time: v.time || '',
    client: v.client,
    location: v.location || '',
    type: v.purpose || 'Site visit',
    assignedTo: v.engineer,
    status: v.status ? { label: v.status, tone: v.statusTone || 'info', icon: 'dot' } : { label: 'Scheduled', tone: 'info', icon: 'dot' },
  };
}

function formatEscalations(tickets: any[]) {
  return tickets
    .filter((t: any) => t.status && /escalat/i.test(t.status))
    .map((t: any) => ({
      ticket: t.id,
      client: t.client,
      issue: t.issue,
      assignedTo: t.owner,
      customerUpdate: 'Required by 2:00 PM',
      note: 'Customer update required for ' + t.id + '. Do not mark as resolved without closure note and customer confirmation.',
    }));
}

function formatMaintenance(tickets: any[]) {
  return tickets.map((t: any) => ({
    equipmentId: t.equipment,
    client: t.client,
    equipment: t.equipment,
    warrantyTill: 'Oct 2027',
    nextService: 'Jan 2027',
    serviceType: 'Preventive maintenance',
    status: { label: t.status || 'Scheduled', tone: t.statusTone || 'success' },
  }));
}

crmServiceRouter.get('/overview', async (_req, res) => {
  await ensureServiceSeeded();
  const tickets = await CrmServiceTicketModel.find({ isDeleted: { $ne: true } }).lean();
  const visits = await CrmSiteVisitModel.find({ isDeleted: { $ne: true } }).lean();
  const ticketList = tickets.map(formatTicket);

  const kpis = {
    open: ticketList.filter((t) => !/closed/i.test(t.status.label) && !t.responseDue.overdue).length,
    dueToday: ticketList.filter((t) => t.responseDue.overdue).length,
    escalated: ticketList.filter((t) => /escalat/i.test(t.status.label)).length,
    closedThisMonth: ticketList.filter((t) => /closed/i.test(t.status.label)).length,
    closedChange: '+20%',
  };

  successResponse(
    res,
    {
      ...serviceOverviewMock,
      kpis,
      tickets: ticketList,
      visits: visits.map(formatVisit),
      escalations: formatEscalations(tickets),
      maintenance: formatMaintenance(tickets),
    },
    'Service overview retrieved',
  );
});

crmServiceRouter.get('/tickets/new', (_req, res) => {
  const draft = {
    id: `SR-2026-${Math.floor(Math.random() * 800 + 100)}`,
    reportedOn: new Date().toISOString().slice(0, 10),
    owner: 'Udit Sharma',
    client: 'Aarogya Ayurveda',
    contact: 'Dr. Neha',
    phone: '+91 98765 43210',
    email: 'neha@example.com',
    equipment: 'EQ-2026-0086 / Steam Chamber',
    sourceOrder: 'SO0086',
    warrantyUntil: '2027-10-31',
    source: 'Phone',
    category: 'Temperature control',
    priority: 'High',
    serviceType: 'Remote initially',
    subject: 'Steam chamber temperature fluctuation',
    description: 'The client reported that the steam chamber temperature is fluctuating during operation.',
    attachments: [],
    dueDate: new Date().toISOString().slice(0, 10),
    dueTime: '15:00',
    targetResponse: '1 hour',
  };
  successResponse(res, draft, 'Ticket draft retrieved');
});

crmServiceRouter.get('/tickets/:id', (req, res) => {
  successResponse(res, { ...mockServiceTicket, id: req.params.id }, 'Ticket retrieved');
});

crmServiceRouter.get('/tickets/:id/closure', (req, res) => {
  const closure = {
    ticketId: req.params.id,
    client: 'Aarogya Ayurveda Hospital',
    equipmentId: 'EQ-0086',
    warrantyCovered: true,
    resolution: 'Controller connection checked and temperature calibration completed.',
    engineer: 'Udit Sharma',
    visitDate: new Date().toISOString().slice(0, 10),
    checklist: [
      { label: 'Temperature stable test – Passed', done: true },
      { label: 'Equipment demo – Done', done: true },
      { label: 'Safety check – Done', done: true },
    ],
    partsReplaced: 'None',
    serviceCharge: 0,
    evidence: [{ name: 'Calibration-report.pdf', size: '124 KB' }],
    customerStatus: 'Pending',
    signature: '',
    followUpDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    followUpNote: 'Check-in on temperature stability next week.',
    closureDate: new Date().toISOString().slice(0, 10),
    engineerNotes: 'Replaced temperature sensor probe and calibrated controller.',
    customerFeedback: 'Satisfied',
    rating: 5,
    signedBy: 'Dr. Neha Verma',
  };
  successResponse(res, closure, 'Closure details retrieved');
});

const mockServiceTicket = {
  id: 'SR-0046',
  status: 'In Progress',
  client: 'Aarogya Ayurveda',
  equipmentId: 'EQ-0086',
  equipment: 'Steam Chamber',
  salesOrder: 'SO-0086',
  issue: 'Temperature fluctuation',
  priority: 'High',
  resolution: 'Not resolved',
  warranty: { status: 'Under Warranty', until: 'Oct 2027' },
  raisedOn: '17 Nov 2026',
  raisedBy: 'Aarogya Ayurveda',
  owner: 'Udit Sharma',
  contact: 'Dr. Neha Verma',
  address: 'Jaipur, Rajasthan',
  opportunity: '–',
  description: 'Client reported that the Steam Chamber (EQ-0086) is showing temperature fluctuation during operation.',
  timeline: [
    { title: 'Ticket created', text: 'Service ticket SR-0046 raised.', at: '17 Nov 2026, 10:05 AM', done: true },
    { title: 'Assigned to engineer', text: 'Ticket assigned to Udit Sharma.', at: '17 Nov 2026, 10:12 AM', done: true },
    { title: 'Status updated', text: 'Status changed to In Progress.', at: '17 Nov 2026, 10:15 AM', done: true },
  ],
  schedule: {
    engineer: 'Udit Sharma',
    mode: 'Remote',
    date: '2026-11-17',
    slot: '15:00 – 16:00',
    contact: 'Dr. Neha Verma',
    address: 'Jaipur, Rajasthan',
    reason: 'Diagnosis',
    remind: true,
    remindBefore: '30 min',
  },
  parts: [],
};

export default crmServiceRouter;