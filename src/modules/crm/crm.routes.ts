import { Router } from 'express';
import path from 'path';
import { successResponse } from '../../utils/api-response';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { crmAccessMiddleware } from '../../middlewares/crm-access.middleware';
import { validateFormData } from './forms/form-validation';
import { CrmRecord } from '../../models/crm-record.model';
import { CampaignModel } from '../../models/campaign.model';
import { CrmServiceTicketModel } from '../../models/crm/crm-service-ticket.model';

import { crmAuthRouter } from './auth/auth.routes';
import { crmMeRouter } from './auth/me.routes';
import { crmAuthController } from './auth/auth.controller';

import { crmDashboardRouter } from './dashboard/dashboard.routes';
import { getCompanyDashboard } from './dashboard/dashboard.controller';

import { crmLeadsRouter } from './leads/leads.routes';
import { getLeadsOverview, getLead, createLead, getImports, previewImport } from './leads/leads.controller';

import { crmOpportunitiesRouter } from './opportunities/opportunities.routes';
import { getPipeline, getOpportunity, createOpportunity, updateOpportunity, updateStage, logActivity } from './opportunities/opportunities.controller';

import { crmClientsRouter } from './clients/clients.routes';
import { getClientsOverview } from './clients/clients.controller';

import { crmAccountsRouter } from './accounts/accounts.routes';
import { crmProformaInvoiceRouter } from './billing/billing.routes';
import { crmCreditNotesRouter } from './accounts/credit-notes.routes';
import { crmTaxInvoiceRouter } from './accounts/tax-invoice.routes';
import { crmDeliveryChallanRouter } from './accounts/delivery-challan.routes';
import { crmDebitNotesRouter } from './accounts/debit-notes.routes';
import { crmJobOrderRouter } from './production/job-order.routes';
import { crmProductionOrderRouter } from './production/production-order.routes';
import { crmTeamRouter } from './team/team.routes';
import { crmServiceRouter } from './service/service.routes';
import { crmQuotationsRouter } from './quotations/quotations.routes';
import { crmEstimatesRouter } from './quotations/estimates.routes';
import { crmProjectsRouter } from './projects/projects.routes';
import { crmProductionRouter } from './production/production.routes';
import { crmPurchaseRouter } from './purchase/purchase.routes';
import { crmInventoryRouter } from './inventory/inventory.routes';
import { crmMarketingRouter } from './marketing/marketing.routes';
import { crmTasksRouter, getWorkOverviewHandler } from './tasks/tasks.routes';
import { crmReportsRouter } from './reports/reports.routes';
import { crmSettingsRouter } from './settings/settings.routes';
import { crmTopbarRouter } from './topbar/topbar.routes';
import { crmRecordsRouter } from './records/records.routes';
import { crmWorkflowsRouter } from './workflows/workflows.routes';
import { crmAiAutomationRouter } from './ai-automation/ai-automation.routes';
import { dropdownsRouter } from '../../routes/dropdowns.routes';
import { ensureDropdownDefaults } from '../../controllers/dropdowns.controller';

export const crmRouter = Router();

// ─── CRM Authentication & Staff Identity ─────────────────────────────────────
crmRouter.use('/auth', crmAuthRouter);
crmRouter.use(authMiddleware, crmAccessMiddleware);
crmRouter.use(crmMeRouter);
crmRouter.use(crmAiAutomationRouter);

// Users list endpoint
crmRouter.get('/users', async (_req, res) => {
  try {
    const { UserModel } = await import('../../models/user.model');
    const users = await UserModel.find()
      .select('name email phone role crmRole adminRole adminAccess avatar employeeId crmAccess productAccess permissions createdAt updatedAt')
      .sort({ createdAt: -1 })
      .lean();

    const items = users.map((u: any) => {
      const isSuper = u.role === 'superadmin' || u.adminRole === 'superadmin';
      const crmRole = u.crmRole || (isSuper ? 'Super Admin' : (u.role === 'admin' ? 'Admin Executive' : 'Sales Manager'));
      const adminRole = u.adminRole || u.role || 'admin';
      const crmAccess = u.crmAccess !== undefined ? Boolean(u.crmAccess) : isSuper;
      const adminAccess = u.adminAccess !== undefined ? Boolean(u.adminAccess) : isSuper;

      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        role: crmRole,
        crmRole,
        adminRole,
        avatar: u.avatar || '',
        employeeId: u.employeeId || '',
        crmAccess,
        adminAccess,
        productAccess: u.productAccess || (crmAccess && adminAccess ? 'both' : crmAccess ? 'crm' : 'admin'),
        status: { label: 'Active', tone: 'success' },
        createdAt: u.createdAt,
      };
    });

    return successResponse(res, items, 'Users list retrieved');
  } catch {
    return successResponse(res, [], 'Users retrieved');
  }
});

crmRouter.get('/users/:userId', crmAuthController.getUserById);

// Products list endpoint
crmRouter.get('/products', async (_req, res) => {
  try {
    const { ProductModel } = await import('../../models/product.model');
    const products = await ProductModel.find({ isDeleted: { $ne: true } })
      .select('title name sku price priceDiscount stock status category')
      .limit(100)
      .lean();

    const items = products.map((p: any) => ({
      id: p._id.toString(),
      name: p.title || p.name || 'Product',
      sku: p.sku || `SKU-${p._id.toString().slice(-4)}`,
      rate: p.priceDiscount || p.price || 0,
      stock: p.stock || 0,
      category: p.category || 'Standard',
      status: { label: 'In stock', tone: 'success' },
    }));

    return successResponse(res, items, 'Products list retrieved');
  } catch {
    return successResponse(res, [], 'Products retrieved');
  }
});

// Roles list endpoint
crmRouter.get('/roles', async (_req, res) => {
  return successResponse(
    res,
    [
      { id: 'superadmin', name: 'Super Admin', permissions: ['all'] },
      { id: 'admin', name: 'Admin', permissions: ['all'] },
      { id: 'sales_manager', name: 'Sales Manager', permissions: ['sales', 'leads', 'clients', 'quotations'] },
      { id: 'sales_executive', name: 'Sales Executive', permissions: ['leads', 'clients', 'quotations'] },
      { id: 'production_manager', name: 'Production Manager', permissions: ['production', 'inventory'] },
      { id: 'project_engineer', name: 'Project Engineer', permissions: ['projects', 'siteVisits'] },
      { id: 'procurement_manager', name: 'Procurement Manager', permissions: ['purchase', 'inventory'] },
      { id: 'finance_manager', name: 'Finance Manager', permissions: ['accounts', 'invoices', 'payments'] },
      { id: 'service_engineer', name: 'Service Engineer', permissions: ['service', 'tickets'] },
    ],
    'Roles list retrieved'
  );
});

// Units list endpoint
crmRouter.get('/units', (_req, res) => {
  successResponse(
    res,
    [
      { id: 'pcs', code: 'pcs', name: 'Pieces' },
      { id: 'sets', code: 'sets', name: 'Sets' },
      { id: 'sqft', code: 'sqft', name: 'Square Feet' },
      { id: 'kg', code: 'kg', name: 'Kilograms' },
      { id: 'mtr', code: 'mtr', name: 'Meters' },
      { id: 'nos', code: 'nos', name: 'Numbers' },
      { id: 'box', code: 'box', name: 'Boxes' },
    ],
    'Units retrieved'
  );
});

// Workflows, Integrations, Notifications endpoints
crmRouter.get('/workflows/definitions', (_req, res) => {
  successResponse(
    res,
    [
      { id: 'wf-1', name: 'Quotation Approval', entity: 'quotations', steps: ['Manager Review', 'Director Sign-off'], active: true },
      { id: 'wf-2', name: 'Purchase Order Approval', entity: 'purchase', steps: ['Finance Review', 'Admin Approval'], active: true },
      { id: 'wf-3', name: 'Dispatch Release', entity: 'production', steps: ['QC Check', 'Billing Cleared'], active: true },
    ],
    'Workflow definitions retrieved'
  );
});

crmRouter.get('/integrations', (_req, res) => {
  successResponse(
    res,
    [
      { id: 'int-1', provider: 'WhatsApp Business', status: 'connected', events: ['lead.created', 'quotation.sent'] },
      { id: 'int-2', provider: 'Email SMTP', status: 'connected', events: ['invoice.created', 'password.reset'] },
      { id: 'int-3', provider: 'Payment Gateway', status: 'connected', events: ['payment.received'] },
    ],
    'Integrations retrieved'
  );
});

// ─── 1. Dashboard ─────────────────────────────────────────────────────────────
crmRouter.use('/dashboard', crmDashboardRouter);
crmRouter.get('/dashboard/company', getCompanyDashboard);

// ─── 2. Leads & Opportunities ────────────────────────────────────────────────
crmRouter.get('/leads/overview', getLeadsOverview);
crmRouter.get('/leads/imports', getImports);
crmRouter.post('/leads/imports/preview', previewImport);
crmRouter.get('/leads/:id', getLead);
crmRouter.post('/leads', createLead);
crmRouter.use('/leads', crmLeadsRouter);

crmRouter.get('/opportunities/pipeline', getPipeline);
crmRouter.get('/opportunities/:id', getOpportunity);
crmRouter.post('/opportunities', createOpportunity);
crmRouter.post('/opportunities/:id/activities', logActivity);
crmRouter.patch('/opportunities/:id/stage', updateStage);
crmRouter.put('/opportunities/:id', updateOpportunity);
crmRouter.use('/opportunities', crmOpportunitiesRouter);

// ─── 3. Clients ───────────────────────────────────────────────────────────────
crmRouter.use('/clients', crmClientsRouter);

// ─── 4. Management & Finance ──────────────────────────────────────────────────
crmRouter.use('/accounts', crmAccountsRouter);
crmRouter.use('/tax-invoices', crmTaxInvoiceRouter);
crmRouter.use('/proforma-invoices', crmProformaInvoiceRouter);
crmRouter.use('/credit-notes', crmCreditNotesRouter);
crmRouter.use('/debit-notes', crmDebitNotesRouter);
crmRouter.use('/delivery-challans', crmDeliveryChallanRouter);
crmRouter.use('/job-orders', crmJobOrderRouter);
crmRouter.use('/production-orders', crmProductionOrderRouter);
crmRouter.use('/team', crmTeamRouter);
crmRouter.use('/service', crmServiceRouter);
crmRouter.use('/reports', crmReportsRouter);

// ─── 5. Sales & Marketing ─────────────────────────────────────────────────────
crmRouter.use('/quotations', crmQuotationsRouter);
crmRouter.use('/estimates', crmEstimatesRouter);
crmRouter.use('/marketing', crmMarketingRouter);

// ─── 6. Operations & Logistics ────────────────────────────────────────────────
crmRouter.get('/projects/timeline', (_req, res) => successResponse(res, projectsTimelineData, 'Projects timeline retrieved'));
crmRouter.use('/projects', crmProjectsRouter);
crmRouter.use('/production', crmProductionRouter);
crmRouter.use('/purchase', crmPurchaseRouter);
crmRouter.use('/inventory', crmInventoryRouter);
crmRouter.use('/tasks', crmTasksRouter);

// ─── 7. Configuration & Platform Utilities ────────────────────────────────────
crmRouter.use('/settings', crmSettingsRouter);
crmRouter.use('/dropdowns', dropdownsRouter);
crmRouter.use('/topbar', crmTopbarRouter);
crmRouter.use(crmTopbarRouter);
crmRouter.use('/records', crmRecordsRouter);
crmRouter.use('/workflows', crmWorkflowsRouter);

// ─── DIRECT HANDLERS FOR TOP-LEVEL FRONTEND SERVICE ENDPOINTS ───────────────────
// Config-driven modal form submissions:
crmRouter.post('/forms/:formId', async (req, res) => {
  const formId = req.params.formId;
  const prefix = formId.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'FRM';
  const id = `${prefix}-${Date.now().toString().slice(-4)}`;
  const body = req.body || {};
  const actorName = (req as any).crmActor?.name || 'Admin';

  // Server-side validation against form definitions
  const validation = validateFormData(formId, body);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: validation.message,
      fieldErrors: validation.fieldErrors,
      errors: Object.values(validation.fieldErrors),
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const { CrmRecord } = await import('../../models/crm-record.model');

    // If form is assignTask, persist to dashboard.myPriorities AND tasks.companyTasks
    if (formId === 'assignTask') {
      const priorityTask = {
        id,
        task: body.title || 'Untitled Task',
        department: body.department || 'Management',
        time: (body.dueTime || '11:00 AM') + (body.dueDate ? ` (${body.dueDate})` : ''),
        priority: body.priority || 'Normal',
        owner: body.owner || 'Vijay Sharma',
      };

      const companyTask = {
        id,
        title: body.title || 'Untitled Task',
        record: body.linkedRecord
          ? { kind: 'task', label: 'Record', ref: body.linkedRecord }
          : { kind: 'task', label: 'Task', ref: id },
        owner: { name: body.owner || 'Vijay Sharma', role: 'Assignee' },
        department: body.department || 'Management',
        due: {
          day: body.dueDate || 'Today',
          time: body.dueTime || '11:00 AM',
          overdue: false,
        },
        priority: body.priority || 'Normal',
        status: 'To Do',
        action: 'Open',
        instructions: body.instructions || '',
        reviewer: body.reviewer || 'Vijay Sharma',
        createdAt: new Date().toISOString(),
      };

      // Prepend to dashboard.myPriorities
      const existingPrioritiesDoc = await CrmRecord.findOne({ key: 'dashboard.myPriorities' });
      const currentPriorities = existingPrioritiesDoc?.data || [
        { id: 'p1', task: 'Review resort proposal', department: 'Sales', time: '11:30 AM', priority: 'High' },
        { id: 'p2', task: 'Approve purchase request', department: 'Purchase', time: '02:00 PM', priority: 'High' },
        { id: 'p3', task: 'Review project risks', department: 'Projects', time: '03:00 PM', priority: 'Normal' },
      ];
      await CrmRecord.findOneAndUpdate(
        { key: 'dashboard.myPriorities' },
        { key: 'dashboard.myPriorities', data: [priorityTask, ...currentPriorities] },
        { upsert: true, new: true }
      );

      // Prepend to tasks.companyTasks
      const existingTasksDoc = await CrmRecord.findOne({ key: 'tasks.companyTasks' });
      const currentTasks = existingTasksDoc?.data || [];
      await CrmRecord.findOneAndUpdate(
        { key: 'tasks.companyTasks' },
        { key: 'tasks.companyTasks', data: [companyTask, ...currentTasks] },
        { upsert: true, new: true }
      );

      // Also log activity
      const existingActivitiesDoc = await CrmRecord.findOne({ key: 'dashboard.activities' });
      const currentActivities = existingActivitiesDoc?.data || [
        { id: 'act-1', at: '10:30 AM', by: 'Simran Kaur', text: 'Quotation sent to Aarogya Ayurveda (₹4.5L)', module: 'Sales' },
        { id: 'act-2', at: '11:15 AM', by: 'Rajesh Kumar', text: 'QC passed for Panchkarma Table job card', module: 'Production' },
        { id: 'act-3', at: '12:00 PM', by: 'Pooja Iyer', text: 'NEFT payment received ₹1,00,000', module: 'Accounts' },
      ];
      const newActivity = {
        id: `act-${Date.now().toString().slice(-4)}`,
        at: 'Just now',
        by: body.owner || actorName,
        text: `Task assigned: ${body.title || 'Untitled Task'}`,
        module: body.department || 'Management',
      };
      await CrmRecord.findOneAndUpdate(
        { key: 'dashboard.activities' },
        { key: 'dashboard.activities', data: [newActivity, ...currentActivities] },
        { upsert: true, new: true }
      );
    } else if (formId === 'dailyReport') {
      const existingActivitiesDoc = await CrmRecord.findOne({ key: 'dashboard.activities' });
      const currentActivities = existingActivitiesDoc?.data || [];
      const newActivity = {
        id: `act-${Date.now().toString().slice(-4)}`,
        at: 'Just now',
        by: body.submittedBy || 'Vijay Sharma',
        text: `Daily report submitted: ${body.summary || body.title || 'Work log'}`,
        module: body.department || 'Management',
      };
      await CrmRecord.findOneAndUpdate(
        { key: 'dashboard.activities' },
        { key: 'dashboard.activities', data: [newActivity, ...currentActivities] },
        { upsert: true, new: true }
      );
    } else if (formId === 'addEvent') {
      const rawKind = String(body.type || body.kind || 'meeting').toLowerCase();
      const validKinds = ['meeting', 'call', 'task', 'visit', 'review', 'service', 'deadline'];
      const kind = validKinds.includes(rawKind) ? rawKind : 'meeting';

      const eventItem = {
        id: `ev-${Date.now().toString().slice(-4)}`,
        title: body.title || 'Untitled Event',
        date: body.date || body.startDate || new Date().toISOString().slice(0, 10),
        start: body.startTime || body.start || '10:00',
        end: body.endTime || body.end || '11:00',
        kind,
        owner: body.owner || body.assignee || 'Vijay Sharma',
        department: body.department || 'Management',
        reference: body.linkedRecord || body.reference || id,
      };

      const existingCalDoc = await CrmRecord.findOne({ key: 'calendar.work' });
      const currentEvents = existingCalDoc?.data && Array.isArray(existingCalDoc.data)
        ? existingCalDoc.data
        : (Array.isArray(workCalendarData) ? workCalendarData : []);
      await CrmRecord.findOneAndUpdate(
        { key: 'calendar.work' },
        { key: 'calendar.work', data: [eventItem, ...currentEvents] },
        { upsert: true, new: true }
      );
    } else if (formId === 'createTicket') {
      const ticketId = `SR-${Date.now().toString().slice(-4)}`;
      const newTicket = {
        id: ticketId,
        client: body.client || 'Client',
        equipment: body.equipment || 'Equipment',
        issue: body.issue || 'Issue reported',
        assignedTo: body.engineer || 'Udit Sharma',
        priority: {
          label: body.priority || 'Normal',
          tone: body.priority === 'High' ? 'danger' : 'neutral',
        },
        responseDue: {
          label: body.responseDue ? `Due ${body.responseDue}` : 'Today 5:00 PM',
          overdue: false,
        },
        status: { label: 'Open', tone: 'neutral' },
        action: 'View',
      };
      const existingServiceDoc = await CrmRecord.findOne({ key: 'service.overview' });
      if (existingServiceDoc?.data) {
        const overview = existingServiceDoc.data;
        if (!Array.isArray(overview.tickets)) overview.tickets = [];
        overview.tickets.unshift(newTicket);
        if (overview.kpis) overview.kpis.open = (overview.kpis.open || 0) + 1;
        await CrmRecord.findOneAndUpdate(
          { key: 'service.overview' },
          { data: overview }
        );
      } else {
        await CrmRecord.findOneAndUpdate(
          { key: 'service.overview' },
          { key: 'service.overview', data: { tickets: [newTicket], kpis: { open: 1 } } },
          { upsert: true, new: true }
        );
      }
      // Create real ticket document so GET /service/tickets/:id and /service/overview see it
      try {
        await CrmServiceTicketModel.create({
          id: ticketId,
          status: 'Open',
          client: String(body.client || 'Client'),
          equipment: String(body.equipment || 'Equipment'),
          issue: String(body.issue || 'Issue reported'),
          owner: String(body.engineer || 'Udit Sharma'),
          priority: String(body.priority || 'Normal'),
          raisedOn: new Date().toISOString().slice(0, 10),
          dueLabel: body.responseDue || 'Today 5:00 PM',
          contact: String(body.client || ''),
          phone: '',
          email: '',
          description: body.details || '',
          serviceType: '',
          timeline: [],
          parts: [],
          isDeleted: false,
        });
      } catch (err: any) {
        console.warn('[CRM Forms] createTicket: failed to save service ticket model:', err?.message);
      }
      // Sync to service calendar
      const scheduledDate = body.scheduledDate || new Date().toISOString().slice(0, 10);
      const calendarEvent = {
        id: `srv-${ticketId}`,
        title: `Service: ${newTicket.client}`,
        date: scheduledDate,
        start: body.scheduledStart || '09:00',
        end: body.scheduledEnd || '10:00',
        kind: 'service',
        owner: newTicket.assignedTo,
        department: 'Service & Support',
        reference: ticketId,
      };
      const existingCalDoc = await CrmRecord.findOne({ key: 'calendar.service' });
      const currentEvents = existingCalDoc?.data && Array.isArray(existingCalDoc.data)
        ? existingCalDoc.data
        : [];
      await CrmRecord.findOneAndUpdate(
        { key: 'calendar.service' },
        { key: 'calendar.service', data: [calendarEvent, ...currentEvents] },
        { upsert: true, new: true }
      );
    } else if (formId === 'logCommunication') {
      const existingActivitiesDoc = await CrmRecord.findOne({ key: 'dashboard.activities' });
      const currentActivities = existingActivitiesDoc?.data || [];
      const newActivity = {
        id: `act-${Date.now().toString().slice(-4)}`,
        at: 'Just now',
        by: body.owner || actorName,
        text: `Logged ${body.channel || 'communication'} with ${body.contact || 'contact'}: ${body.outcome || 'Logged'}`,
        module: 'Sales',
      };
      await CrmRecord.findOneAndUpdate(
        { key: 'dashboard.activities' },
        { key: 'dashboard.activities', data: [newActivity, ...currentActivities] },
        { upsert: true, new: true }
      );
    }

    // Also record general form submission history
    await CrmRecord.create({
      key: `form_submission.${formId}.${id}`,
      data: { id, formId, ...body },
    });
  } catch (err: any) {
    console.warn(`[CRM Forms] Warning saving form ${formId}:`, err?.message);
  }

  return successResponse(
    res,
    { id, formId, data: body },
    `Form ${formId} submitted successfully`,
    201
  );
});

// Daily Reports (top-level endpoints):
crmRouter.get('/daily-reports/today', async (_req, res) => {
  try {
    const { CrmRecord } = await import('../../models/crm-record.model');
    const doc = await CrmRecord.findOne({ key: 'tasks.dailyReport' });
    if (doc?.data) {
      return successResponse(res, doc.data, 'Today daily report');
    }
  } catch {
    // fallback
  }
  const { mockDailyReport } = await import('./tasks/tasks.routes');
  return successResponse(res, mockDailyReport, 'Today daily report');
});

crmRouter.post('/daily-reports', async (req, res) => {
  try {
    const { CrmRecord } = await import('../../models/crm-record.model');
    await CrmRecord.findOneAndUpdate(
      { key: 'tasks.dailyReport' },
      { key: 'tasks.dailyReport', data: req.body },
      { upsert: true, new: true }
    );
  } catch (err: any) {
    console.warn('[CRM] Error saving daily report:', err?.message);
  }
  return successResponse(res, { ok: true, message: 'Daily report saved successfully' }, 'Daily report saved', 201);
});

// Delete Task (top-level):
crmRouter.delete('/tasks/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const { CrmRecord } = await import('../../models/crm-record.model');
    const deletedDoc = await CrmRecord.findOne({ key: 'tasks.deletedIds' });
    const currentDeleted: string[] = deletedDoc?.data && Array.isArray(deletedDoc.data) ? deletedDoc.data : [];
    if (!currentDeleted.includes(id)) {
      await CrmRecord.findOneAndUpdate(
        { key: 'tasks.deletedIds' },
        { key: 'tasks.deletedIds', data: [...currentDeleted, id] },
        { upsert: true, new: true }
      );
    }

    const tasksDoc = await CrmRecord.findOne({ key: 'tasks.companyTasks' });
    if (tasksDoc?.data && Array.isArray(tasksDoc.data)) {
      tasksDoc.data = tasksDoc.data.filter((t: any) => t.id !== id);
      await CrmRecord.findOneAndUpdate({ key: 'tasks.companyTasks' }, { data: tasksDoc.data });
    }

    const prioDoc = await CrmRecord.findOne({ key: 'dashboard.myPriorities' });
    if (prioDoc?.data && Array.isArray(prioDoc.data)) {
      prioDoc.data = prioDoc.data.filter((p: any) => p.id !== id);
      await CrmRecord.findOneAndUpdate({ key: 'dashboard.myPriorities' }, { data: prioDoc.data });
    }

    const drDoc = await CrmRecord.findOne({ key: 'tasks.dailyReport' });
    if (drDoc?.data?.lines && Array.isArray(drDoc.data.lines)) {
      drDoc.data.lines = drDoc.data.lines.filter((l: any) => l.id !== id && l.taskId !== id);
      await CrmRecord.findOneAndUpdate({ key: 'tasks.dailyReport' }, { data: drDoc.data });
    }
  } catch (err: any) {
    console.warn('[CRM] Error deleting task:', err?.message);
  }
  return successResponse(res, { id }, 'Task deleted');
});

// Work / Tasks (NO 307 REDIRECTS - Direct 200 OK responses):
crmRouter.get('/work/overview', getWorkOverviewHandler);
crmRouter.get('/work', getWorkOverviewHandler);

// Operations & Facilities:
crmRouter.get('/site-visits/new', (_req, res) =>
  successResponse(res, { id: 'SV-NEW', site: 'Jaipur', date: new Date().toISOString().slice(0, 10), engineer: 'Sandeep Kumar' }, 'New site visit')
);
crmRouter.get('/dispatches/new', (_req, res) =>
  successResponse(
    res,
    {
      id: 'DS-2026-0047',
      salesOrder: 'SO-0090',
      jobId: 'JB-0090',
      client: 'Aarogya Ayurveda',
      qcStatus: 'QC Passed',
      unitsReleased: 5,
      dispatchDate: new Date().toISOString().slice(0, 10),
      deliveryExpected: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      siteAddress: 'Aarogya Ayurveda, Tonk Road, Jaipur',
      contactPerson: 'Dr. Neha Verma',
      contactNumber: '+91 98765 43210',
      lines: [
        { id: 'p1', name: 'Steam Chamber', spec: 'Standard model', ordered: 2, packed: 2, dispatched: 2, qc: 'QC Passed' },
        { id: 'p2', name: 'Therapy Table', spec: 'Standard model', ordered: 1, packed: 1, dispatched: 1, qc: 'QC Passed' },
        { id: 'p3', name: 'Shirodhara Stand', spec: 'Adjustable stand', ordered: 2, packed: 2, dispatched: 2, qc: 'QC Passed' },
      ],
      transporter: 'SafeExpress Logistics',
      vehicleNo: 'RJ-14-GA-9021',
      lrNumber: 'LR-882910',
      freight: 3500,
      paidBy: 'Company',
      responsible: 'Karan Singh',
      note: 'Handle with care. Fragile electronic temperature controls included.',
      attachments: [{ name: 'Packing_List_DS-2026-0047.pdf', size: '245 KB' }],
    },
    'New dispatch'
  )
);
crmRouter.get('/vendors/new', (_req, res) =>
  successResponse(res, { id: 'VND-NEW', name: 'New Vendor', rating: '5 / 5' }, 'New vendor')
);
crmRouter.get('/office-requests/new', (_req, res) =>
  successResponse(
    res,
    {
      id: 'OR-2026-0023',
      subject: 'PrinterMaintenance',
      type: 'Maintenance',
      branch: 'Ghaziabad',
      raisedBy: 'Simran Kaur',
      assignedTo: 'Kiran Sharma',
      priority: 'Normal',
      raisedOn: new Date().toISOString().slice(0, 10),
      due: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      estimate: 2500,
      status: 'Pending',
      description: 'Printer maintenance request.',
      vendor: '',
      quotation: [],
      checklist: [{ label: 'Inspect', done: true }, { label: 'Obtain estimate', done: false }],
      activityNotes: '',
      actualCost: 0,
      approvalBy: 'Vijay Sharma',
    },
    'New office request'
  )
);

// Records & Calendars:
const workCalendarData = [
  { id: 'ev1', title: 'Production review', date: new Date().toISOString().slice(0, 10), start: '11:00', end: '12:00', kind: 'review', owner: 'Rajesh Kumar', department: 'Production', reference: 'JB-0086' },
  { id: 'ev2', title: 'Client proposal discussion', date: new Date().toISOString().slice(0, 10), start: '12:30', end: '13:30', kind: 'call', owner: 'Simran Kaur', department: 'Sales', reference: 'EN-1042' },
  { id: 'ev3', title: 'Installation planning', date: new Date().toISOString().slice(0, 10), start: '15:00', end: '16:00', kind: 'meeting', owner: 'Sandeep Kumar', department: 'Projects', reference: 'PJ-0018' },
];

const projectsTimelineData = {
  from: '2026-09-21',
  to: '2026-12-20',
  today: new Date().toISOString().slice(0, 10),
  rows: [
    {
      id: 'PJ-0018',
      name: 'PJ-0018 · Serene Resort',
      subtitle: 'Installation · Goa',
      start: '2026-09-22',
      end: '2026-11-10',
      progress: 68,
      status: { label: 'At risk', tone: 'danger', icon: 'warning' },
      milestones: [
        { date: '2026-10-01', label: 'Equipment delivered', done: true },
        { date: '2026-10-17', label: 'Site readiness', done: false },
        { date: '2026-11-05', label: 'Handover', done: false },
      ],
    },
    {
      id: 'PJ-0019',
      name: 'PJ-0019 · Wellness Spa',
      subtitle: 'Execution · Kochi',
      start: '2026-10-01',
      end: '2026-11-25',
      progress: 45,
      status: { label: 'On track', tone: 'success', icon: 'check' },
      milestones: [
        { date: '2026-10-10', label: 'Electrical inspection', done: true },
        { date: '2026-10-20', label: 'Electrical works', done: false },
      ],
    },
  ],
};

const reportsCatalogData = [
  { key: 'monthly-sales-summary', title: 'Monthly Sales & Revenue Report', category: 'Sales' },
  { key: 'project-timeline-variance', title: 'Project Timeline Variance', category: 'Operations' },
  { key: 'inventory-aging', title: 'Inventory Aging Report', category: 'Supply Chain' },
];

crmRouter.get('/calendar/work', async (_req, res) => {
  try {
    const existing = await CrmRecord.findOne({ key: 'calendar.work' });
    if (existing && Array.isArray(existing.data) && existing.data.length > 0) {
      return successResponse(res, existing.data, 'Work calendar retrieved from database');
    }
  } catch (err: any) {
    console.warn('[CRM Calendar] Error querying work calendar from DB:', err?.message);
  }
  return successResponse(res, workCalendarData, 'Work calendar retrieved');
});
crmRouter.get('/calendar/service', async (_req, res) => {
  try {
    const existing = await CrmRecord.findOne({ key: 'calendar.service' });
    if (existing && Array.isArray(existing.data) && existing.data.length > 0) {
      return successResponse(res, existing.data, 'Service calendar retrieved from database');
    }
    return successResponse(res, existing?.data || [], 'Service calendar retrieved');
  } catch (err: any) {
    console.warn('[CRM Calendar] Error querying service calendar from DB:', err?.message);
  }
  return successResponse(res, [], 'Service calendar retrieved');
});
crmRouter.get('/reports/catalog', async (_req, res) => {
  try {
    const { pathToFileURL } = await import('node:url');
    const catalogPath = path.resolve(__dirname, '../../../../ensis_crm/src/mocks/reports-catalog');
    const mod = await import(pathToFileURL(catalogPath).href);
    if (mod?.reportsCatalogMock) {
      return successResponse(res, mod.reportsCatalogMock, 'Reports catalog retrieved');
    }
  } catch (err: any) {
    console.warn('[CRM Reports] Error loading catalog:', err?.message);
  }
  return successResponse(res, reportsCatalogData, 'Reports catalog retrieved');
});

// Sales orders:
const mockSalesOrder = {
  id: 'SO-2026-0090',
  status: 'In Production',
  quotationId: 'QT-2026-0130',
  quotationRevision: 2,
  orderDate: '2026-11-17',
  client: 'Aarogya Ayurveda',
  clientContact: 'Dr. Neha Verma',
  city: 'Jaipur',
  businessType: 'Equipment',
  owner: 'Rajesh Kumar',
  dispatchDate: '2026-11-23',
  deliverySite: 'Jaipur',
  address: 'Tonk Road, Jaipur',
  value: 204350,
  targetDispatchDate: '2026-12-05',
  deliveryAddress: 'Aarogya Ayurveda, Tonk Road, Jaipur',
  paymentTerms: '50% advance (paid), 50% against PI before dispatch',
  lines: [
    { id: 'l1', name: 'Steam Chamber', spec: 'Standard model', qty: 2, unit: 'Nos.', rate: 65000, discount: 0, gst: 18 },
    { id: 'l2', name: 'Therapy Table', spec: 'Standard model', qty: 1, unit: 'Nos.', rate: 45000, discount: 0, gst: 18 },
    { id: 'l3', name: 'Shirodhara Stand', spec: 'Adjustable stand', qty: 2, unit: 'Nos.', rate: 12500, discount: 0, gst: 18 },
  ],
  discount: 10000,
  advancePercent: 50,
  stages: [
    { label: 'Confirmed', detail: '17 Nov 2026, 10:20 AM', state: 'done' },
    { label: 'Advance Received', detail: '17 Nov 2026, 11:05 AM', state: 'done' },
    { label: 'Production', detail: 'In Progress', state: 'current' },
    { label: 'QC', detail: 'Pending', state: 'pending' },
    { label: 'Dispatch', detail: 'Planned 23 Nov 2026', state: 'pending' },
  ],
  linkedDocuments: [
    { label: 'Quotation', id: 'QT-2026-0130 Rev 2', note: '(from Rev 1)' },
    { label: 'Job Bag (Production)', id: 'JB0090' },
    { label: 'Invoice', id: 'INV0144' },
    { label: 'Receipt (Advance)', id: 'RC0095' },
  ],
  timeline: [
    { at: '17 Nov 2026, 10:20 AM', text: 'Sales order confirmed (SO-2026-0090)', state: 'done' },
    { at: '17 Nov 2026, 11:05 AM', text: 'Advance received – ₹1,12,100.00 (RC0095)', state: 'done' },
    { at: '17 Nov 2026, 11:30 AM', text: 'Sent to production (JB0090)', state: 'current' },
    { at: '', text: 'QC – Pending', state: 'pending' },
    { at: '', text: 'Dispatch – Planned for 23 Nov 2026', state: 'pending' },
  ],
  notes: '',
  productionProgress: 45,
  siteVisitRequired: false,
};

crmRouter.get('/sales-orders/:id', async (req, res) => {
  const { SalesOrderModel } = await import('../../models/sales-order.model');
  let order = await SalesOrderModel.findOne({ id: req.params.id, isDeleted: { $ne: true } }).lean();
  if (!order && req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
    order = await SalesOrderModel.findById(req.params.id).lean();
  }
  if (order) return successResponse(res, order, 'Sales order retrieved');
  const fallback = await SalesOrderModel.findOne({ isDeleted: { $ne: true } }).lean();
  if (fallback) {
    return successResponse(res, { ...fallback, id: req.params.id }, 'Sales order retrieved');
  }
  return successResponse(res, { ...mockSalesOrder, id: req.params.id }, 'Sales order retrieved');
});
crmRouter.post('/sales-orders', async (req, res) => {
  const { SalesOrderModel } = await import('../../models/sales-order.model');
  const { QuotationModel } = await import('../../models/quotation.model');
  const body = req.body || {};

  let sourceQuote: any = null;
  if (body.quotationId) {
    sourceQuote = await QuotationModel.findOne({ id: body.quotationId, isDeleted: { $ne: true } }).lean();
    if (sourceQuote && sourceQuote.approvalStatus !== 'Approved') {
      return res.status(422).json({
        success: false,
        message: `Quotation ${body.quotationId} is "${sourceQuote.approvalStatus}" — only an approved quotation can be converted to an order.`,
      });
    }
    if (sourceQuote && (!body.evidence || body.accepted !== true || body.termsConfirmed !== true)) {
      return res.status(400).json({
        success: false,
        message: 'Customer acceptance evidence and confirmed terms are required to confirm an order.',
      });
    }
  }

  const count = await SalesOrderModel.countDocuments();
  const id = body.id || `SO-2026-${String(90 + count + 1).padStart(4, '0')}`;
  const order = await SalesOrderModel.create({
    ...body,
    id,
    orderDate: body.orderDate || new Date().toISOString().split('T')[0],
    client: body.client || sourceQuote?.client?.name || 'Client',
    lines: sourceQuote?.lines?.length ? sourceQuote.lines : (body.lines || []),
    value: body.orderValue || sourceQuote?.totalAmount || 0,
    quotationRevision: sourceQuote?.revision || body.quotationRevision || 1,
    owner: body.owner || sourceQuote?.owner || 'Rajesh Kumar',
    status: body.status || 'In Production',
  });

  if (sourceQuote) {
    await QuotationModel.findOneAndUpdate(
      { id: sourceQuote.id },
      {
        $set: {
          status: 'Accepted',
          orderLinkedId: order.id,
          'conversation.orderConfirmed': true,
        },
      }
    );
  }

  return successResponse(res, { id: order.id }, 'Sales order created', 201);
});
crmRouter.put('/sales-orders/:id', async (req, res) => {
  const { SalesOrderModel } = await import('../../models/sales-order.model');
  const id = req.params.id;
  const body = req.body || {};
  await SalesOrderModel.findOneAndUpdate({ id }, { $set: body });
  return successResponse(res, { id }, 'Sales order updated');
});

// Marketing aliases:
const campaignDraft = {
  code: 'CMP-2026-0018',
  name: 'Clinical Equipment Outreach',
  status: 'Draft',
  owner: 'Ritu Sharma',
  leadOwner: 'Simran',
  objective: 'Qualified equipment enquiries',
  expectedLeads: 60,
  audience: 'Ayurveda Clinics / Wellness Centres / Spas',
  regions: 'Delhi NCR / Jaipur / Mumbai',
  start: new Date().toISOString().slice(0, 10),
  end: '2026-11-30',
  channels: ['Meta Ads', 'Google Ads', 'Email'],
  budget: 18000,
  allocation: { 'Meta Ads': 8000, 'Google Ads': 7000, Email: 3000 },
  utm: { source: 'clinical_outreach', medium: 'paid_ads', campaign: 'cmp-2026-0018', content: 'equipment_creative', term: '' },
  landingUrl: 'https://ensis.in',
  integrationsConfigured: false,
  creative: { name: 'clinical_equipment_creative.jpg', size: '1.2 MB' },
  text: 'Advanced clinical equipment for Ayurveda and wellness spaces.',
  approver: 'Vijay Sharma',
};

const templateDraft = {
  id: 'TemplateEquipmentQuotationFollowup',
  name: 'QuoteFollowup',
  channel: 'Email',
  status: 'Draft',
  category: 'Sales Followup',
  sender: 'Not configured',
  language: 'English',
  subject: 'Following up on quotation {{quote_no}}',
  body: 'Hi {{client_name}},\n\nfollowing up on the ENSIS equipment quotation.\n\nRegards\n{{owner_name}}',
  variables: [
    { key: 'client_name', label: 'Client name', sample: 'Dr Neha' },
    { key: 'quote_no', label: 'Quotation number', sample: 'QT0130Rev2' },
  ],
};

crmRouter.get('/campaigns/new', async (_req, res) => {
  try {
    const latest: any = await CampaignModel.findOne({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).lean();
    if (latest) {
      return successResponse(res, { ...latest, code: latest.id }, 'Campaign draft retrieved');
    }
  } catch (err: any) {
    console.warn('[CRM Campaigns] Error fetching latest campaign:', err?.message);
  }
  return successResponse(res, campaignDraft, 'New campaign draft');
});

crmRouter.get('/campaigns/:code', async (req, res) => {
  try {
    const campaign: any = await CampaignModel.findOne({ $or: [{ id: req.params.code }, { code: req.params.code }], isDeleted: { $ne: true } }).lean();
    if (campaign) {
      return successResponse(res, { ...campaign, code: campaign.id }, 'Campaign retrieved');
    }
  } catch (err: any) {
    console.warn('[CRM Campaigns] Error fetching campaign:', err?.message);
  }
  return successResponse(res, { ...campaignDraft, code: req.params.code }, 'Campaign retrieved');
});

crmRouter.get('/templates/new', (_req, res) => {
  successResponse(res, templateDraft, 'New template draft');
});

crmRouter.get('/templates/:id', async (req, res) => {
  try {
    const existing = await CrmRecord.findOne({ key: 'marketing.templates' }).lean<any>();
    const map = existing?.data;
    if (map && map[req.params.id]) {
      return successResponse(res, map[req.params.id], 'Template retrieved');
    }
  } catch (err: any) {
    console.warn('[CRM Templates] Error fetching template:', err?.message);
  }
  return successResponse(res, { ...templateDraft, id: req.params.id }, 'Template retrieved');
});

// Topbar:
const mockApprovals = {
  totalAwaiting: '₹58,200.00',
  requests: [
    {
      id: 'QT-2026-0130 Rev1',
      type: 'quotation',
      typeLabel: 'Quotation Discount',
      amount: '₹10,000.00',
      requestedOn: '17 Nov 2026',
      age: '0 day',
      requestedBy: 'Simran Kaur',
      reason: 'Additional discount to close the order.',
      status: 'pending',
      assignedToMe: true,
      approver: 'Vijay Sharma',
      details: {
        client: 'Aarogya Ayurveda',
        linkedRecord: 'OP-2026-0061',
        documentNo: 'QT-2026-0130 Rev1',
        documentDate: '16 Nov 2026',
        summary: [{ label: 'Subtotal', value: '₹1,90,000.00' }, { label: 'Discount', value: '₹10,000.00' }, { label: 'Total', value: '₹2,12,400.00' }],
      },
    },
  ],
};

const mockFollowUps = [
  { id: 'fu-1', title: 'Dr. Neha Verma – Aarogya Ayurveda', dueTime: 'Today 2:00 PM', purpose: 'Floor plan and table delivery schedule discussion', status: 'Due Today', priority: 'High' },
  { id: 'fu-2', title: 'Rahul Mehta – Serene Resort', dueTime: 'Today 3:30 PM', purpose: 'Quotation review and revised BOQ submission', status: 'Due Today', priority: 'Medium' },
];

const mockNotifications = [
  { id: 'nt-1', title: 'New lead assigned', body: 'Lead from Website has been assigned to you.', time: '10 min ago', read: false },
  { id: 'nt-2', title: 'Quotation Approved', body: 'Discount approval granted for QT-2026-0130.', time: '1 hour ago', read: false },
];

crmRouter.get('/approvals', async (req: any, res) => {
  try {
    const { QuotationModel } = await import('../../models/quotation.model');
    const pendingQuotes = await QuotationModel.find({
      isDeleted: { $ne: true },
      $or: [{ approvalStatus: 'Pending' }, { status: 'Awaiting approval' }, { approvalStatus: 'Approved' }],
    })
      .sort({ updatedAt: -1 })
      .limit(20)
      .lean();

    if (pendingQuotes.length > 0) {
      const requests = pendingQuotes.map((q: any) => {
        const isPending = q.approvalStatus === 'Pending' || q.status === 'Awaiting approval';
        const amountVal = Number(q.totalAmount || 0);
        return {
          id: `${q.id}`,
          type: 'quotation',
          typeLabel: q.customScope ? 'Custom Scope / Costing' : 'Quotation Approval',
          amount: `₹${amountVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          requestedOn: q.date || 'Recently',
          age: '0 day',
          requestedBy: q.owner || 'Sales Team',
          reason: q.sendBlockedReasons?.[0] || q.revisionReason || `Discount ₹${Number(q.discount || 0).toLocaleString('en-IN')} review`,
          status: isPending ? 'pending' : 'approved',
          assignedToMe: isPending,
          approver: q.reviewer || q.approvedBy || req.crmActor?.name || 'Admin',
          details: {
            client: q.client?.name || 'Client',
            linkedRecord: q.opportunity || q.id,
            documentNo: `${q.id} Rev${q.revision || 1}`,
            documentDate: q.date || '',
            summary: [
              { label: 'Discount', value: `₹${Number(q.discount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` },
              { label: 'Freight', value: `₹${Number(q.shipping || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` },
              { label: 'Total', value: `₹${amountVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` },
            ],
          },
        };
      });

      const totalPendingAmt = pendingQuotes
        .filter((q: any) => q.approvalStatus === 'Pending' || q.status === 'Awaiting approval')
        .reduce((sum: number, q: any) => sum + Number(q.totalAmount || 0), 0);

      return successResponse(
        res,
        {
          totalAwaiting: `₹${totalPendingAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          requests,
        },
        'Approvals retrieved'
      );
    }
  } catch {
    // Fallback below if DB read fails
  }
  return successResponse(res, mockApprovals, 'Approvals retrieved');
});

crmRouter.post('/approvals/:id/decision', async (req, res) => {
  try {
    const headerRole = String(req.headers['x-crm-role'] || '').toLowerCase();
    if (headerRole && !headerRole.includes('super') && !headerRole.includes('admin') && !headerRole.includes('manager')) {
      return res.status(403).json({ success: false, message: 'Only Manager or Super Admin can decide approvals.' });
    }
    const rawId = decodeURIComponent(req.params.id).split(' ')[0];
    const decision = String(req.body?.decision || 'approve').toLowerCase();
    const notes = String(req.body?.notes || '').trim();
    const { QuotationModel } = await import('../../models/quotation.model');
    const { computeSpecHash } = await import('./quotations/quotation-controls.service');

    const quote = await QuotationModel.findOne({ id: rawId, isDeleted: { $ne: true } }).lean();
    if (quote) {
      if (decision === 'approve') {
        await QuotationModel.findOneAndUpdate(
          { id: rawId },
          {
            $set: {
              status: 'Approved',
              approvalStatus: 'Approved',
              approvedBy: 'Reviewer',
              approvedAt: new Date().toISOString(),
              approvedSnapshotHash: computeSpecHash(quote),
              specChanged: false,
              sendBlockedReasons: [],
            },
          }
        );
      } else {
        await QuotationModel.findOneAndUpdate(
          { id: rawId },
          {
            $set: {
              status: 'Draft',
              approvalStatus: 'Returned',
              approvedBy: '',
              approvedSnapshotHash: '',
              revisionReason: notes || quote.revisionReason,
            },
          }
        );
      }
      return successResponse(res, { id: rawId, status: decision === 'approve' ? 'APPROVED' : 'RETURNED' }, 'Decision recorded');
    }
  } catch {
    // Fallback for non-quotation approval items
  }
  return successResponse(res, { id: req.params.id, status: req.body.decision || 'APPROVED' }, 'Decision recorded');
});

crmRouter.get('/follow-ups', async (_req, res) => {
  try {
    const { LeadModel } = await import('../../models/lead.model');
    const leads = await LeadModel.find({ isDeleted: { $ne: true } }).limit(5).lean();
    const items = leads.map((l, idx) => ({
      id: `fu-${l._id}`,
      title: `${l.firstName || ''} ${l.lastName || ''} – ${l.companyName || 'Clinic'}`.trim(),
      dueTime: l.followUpDate ? `${l.followUpDate} ${l.followUpTime || ''}`.trim() : `Today ${2 + idx}:00 PM`,
      purpose: l.interestedProduct ? `Discussion regarding ${l.interestedProduct}` : 'Requirement review and quotation discussion',
      status: 'Due Today',
      priority: l.priority || 'High',
    }));
    return successResponse(res, items.length > 0 ? items : mockFollowUps, 'Follow-ups retrieved');
  } catch {
    return successResponse(res, mockFollowUps, 'Follow-ups retrieved');
  }
});

crmRouter.get('/notifications', async (_req, res) => {
  try {
    const { LeadModel } = await import('../../models/lead.model');
    const recentLeads = await LeadModel.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).limit(3).lean();
    const items = recentLeads.map(l => ({
      id: `nt-${l._id}`,
      title: 'New Lead: ' + (`${l.firstName || ''} ${l.lastName || ''}`.trim() || 'Website Visitor'),
      body: `Interested in ${l.interestedProduct || 'Ayurvedic equipment'} (${l.companyName || l.city || 'Delhi NCR'}).`,
      time: 'Recently',
      read: false,
    }));
    return successResponse(res, items.length > 0 ? items : mockNotifications, 'Notifications retrieved');
  } catch {
    return successResponse(res, mockNotifications, 'Notifications retrieved');
  }
});

crmRouter.post('/notifications/read', (_req, res) => successResponse(res, { ok: true }, 'Notifications marked read'));
crmRouter.get('/search', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return successResponse(res, [], 'Search results');
    const regex = new RegExp(q, 'i');
    const { LeadModel } = await import('../../models/lead.model');
    const leads = await LeadModel.find({
      $or: [{ firstName: regex }, { lastName: regex }, { phone: regex }, { companyName: regex }]
    }).limit(8).lean();

    const results = leads.map(l => ({
      id: l._id.toString(),
      title: `${l.firstName || ''} ${l.lastName || ''}`.trim() || 'Lead',
      type: 'lead',
      typeLabel: 'Lead',
      meta: l.phone || l.companyName || 'CRM Lead',
      href: `/sales/leads`,
      keywords: `${l.phone} ${l.companyName} ${l.city}`,
    }));
    return successResponse(res, results, 'Search results');
  } catch {
    return successResponse(res, [], 'Search results');
  }
});

// ─── MASTER LOOKUPS ENDPOINT ──────────────────────────────────────────────────
crmRouter.get('/lookups', async (_req, res) => {
  try {
    const { DropdownOptionModel } = await import('../../models/dropdown-option.model');
    const { UserModel } = await import('../../models/user.model');
    const { LeadModel } = await import('../../models/lead.model');

    const users = await UserModel.find({
      isDeleted: { $ne: true },
      $or: [
        { role: 'superadmin' },
        { crmAccess: true },
        { permissions: 'crm' },
      ],
    })
      .select('name role email')
      .lean();
    const leads = await LeadModel.find({ isDeleted: { $ne: true } })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const seenOwners = new Set<string>();
    const salesOwners: Array<{ value: string; label: string }> = [];
    for (const u of users) {
      const val = (u.name || '').toLowerCase().replace(/\s+/g, '-');
      if (!val || seenOwners.has(val)) continue;
      seenOwners.add(val);
      salesOwners.push({
        value: val,
        label: `${u.name || ''} · ${u.role || 'Staff'}`.trim(),
      });
    }

    const relationshipOwners = Array.from(new Set(users.map(u => `${u.name || ''}`.trim()).filter(Boolean)));

    const recentLeads = leads.map(l => {
      const code = `LD-${l._id.toString().slice(-4).toUpperCase()}`;
      const name = `${l.firstName || ''} ${l.lastName || ''}`.trim();
      const comp = l.companyName ? ` (${l.companyName})` : '';
      return {
        value: code,
        label: name ? `${code} · ${name}${comp}` : code,
      };
    });

    const leadPicker = leads.map(l => ({
      value: `LD-${l._id.toString().slice(-4).toUpperCase()}`,
      label: `${l.firstName || ''} ${l.lastName || ''} · ${l.companyName || 'Clinic'}`.trim(),
    }));

    const masterLookups = {
      interests: ["Panchkarma Clinic Setup", "Clinic Setup", "Spa Setup", "Equipment", "Turnkey Project", "Consultancy"],
      leadSources: [
        "Referral",
        "Website",
        "Social Media",
        "LinkedIn",
        "Meta Ads",
        "Google Ads",
        "WhatsApp",
        "Excel Import",
        "Existing Database",
      ],
      contactTypes: ["Ayurveda Clinic", "Hospital", "Resort", "Spa", "Wellness Centre", "Retreat", "Individual"],
      clientTypes: ["Ayurveda Clinic", "Clinic", "Resort", "Spa", "Wellness Centre", "Retreat", "Hospital"],
      cities: ["Jaipur", "Goa", "Pune", "Kochi", "Delhi", "Ahmedabad", "Mumbai", "Bengaluru"],
      countries: ["India", "Nepal", "Sri Lanka", "UAE"],
      salesTeams: ["Turnkey Sales", "Equipment Sales", "Consultancy"],
      businessTypes: ["Equipment Sales", "Turnkey", "Consultancy"],
      clientBusinessTypes: ["Equipment", "Turnkey", "Consultancy"],
      leadStages: ["New", "Contacted", "Qualified", "Quotation Sent", "Negotiation"],
      opportunityStages: ["Requirement Assessment", "Proposal Preparation", "Quotation Sent", "Negotiation"],
      followUpTypes: ["Call", "WhatsApp", "Email", "Meeting", "Site Visit"],
      nextActions: ["Call", "WhatsApp", "Email", "Meeting", "Prepare BOQ", "Send Quotation"],
      paymentTerms: ["50% advance, balance before dispatch", "100% advance", "30% advance, 70% on delivery", "Net 30 days"],
      clientStatuses: ["Active", "Inactive", "On hold"],
      timezones: ["IST"],
      salesOwners: salesOwners.length > 0 ? salesOwners : [
        { value: "simran", label: "Simran Kaur · Sales Manager" },
        { value: "amit-mehta", label: "Amit Mehta · Sales Executive" },
        { value: "ritu", label: "Ritu Sharma · Marketing Manager" },
      ],
      relationshipOwners: relationshipOwners.length > 0 ? relationshipOwners : ["Simran Kaur", "Amit Mehta", "Ritu Sharma"],
      recentLeads: recentLeads.length > 0 ? recentLeads : [
        { value: "LD-1042", label: "LD-1042" },
        { value: "LD-1041", label: "LD-1041" },
      ],
      leadPicker: leadPicker.length > 0 ? leadPicker : [
        { value: "LD-1042", label: "Dr. Neha Verma · Aarogya Ayurveda" },
        { value: "LD-1043", label: "Rahul Mehta · Serene Resort" },
        { value: "LD-1044", label: "Dr. Anil Rao · Veda Clinic" },
      ],
      reminders: ["30 minutes before", "1 hour before", "1 day before", "No reminder"],
      directions: ["Outbound", "Inbound"],
      activityOutcomes: [
        "Connected – discussed requirements",
        "Connected – requested quotation",
        "No answer",
        "Call back later",
        "Not interested",
      ],
    };

    const configurableKeys = [
      'interests', 'leadSources', 'contactTypes', 'clientTypes', 'cities', 'countries', 'salesTeams',
      'businessTypes', 'clientBusinessTypes', 'leadStages', 'opportunityStages', 'followUpTypes',
      'nextActions', 'paymentTerms', 'clientStatuses', 'timezones', 'reminders', 'directions', 'activityOutcomes',
      'payment-modes', 'expense-types', 'expense-categories', 'bank-accounts', 'crm-units',
      'credit-note-copy-types', 'debit-note-copy-types', 'invoice-copy-types', 'credit-note-reasons', 'debit-note-reasons',
      'project-types', 'project-stages', 'production-workshops', 'production-operations', 'task-priorities', 'task-statuses', 'warehouses',
      'purchase-departments', 'stock-issue-reasons', 'stock-adjustment-reasons', 'departments', 'leave-categories',
      'service-types', 'service-categories', 'job-order-approval-statuses',
      'branches', 'office-request-categories', 'gst-rates', 'estimate-statuses',
    ];
    await ensureDropdownDefaults(configurableKeys);
    const configurableOptions = await DropdownOptionModel.find({ list: { $in: configurableKeys }, isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .select('list label value -_id')
      .lean();
    const dropdownOptions: Record<string, string[]> = {};
    for (const key of configurableKeys) {
      const options = configurableOptions.filter((option) => option.list === key);
      dropdownOptions[key] = options.map((option) => option.label);
      if (options.length > 0) {
        (masterLookups as Record<string, unknown>)[key] = options.map((option) => option.label);
      }
    }

    return successResponse(res, { ...masterLookups, dropdownOptions }, 'Master lookups retrieved');
  } catch {
    return successResponse(res, {}, 'Master lookups');
  }
});

// ─── EXPORT CSV ENDPOINT ──────────────────────────────────────────────────────
crmRouter.get('/export/:entity', async (req, res) => {
  try {
    const entity = req.params.entity;
    let csvData = '';

    if (entity === 'leads') {
      const { LeadModel } = await import('../../models/lead.model');
      const leads = await LeadModel.find({ isDeleted: { $ne: true } }).lean();
      const headers = ['ID', 'Name', 'Phone', 'Email', 'Company', 'City', 'Status', 'Product'];
      const rows = leads.map(l => [
        l._id,
        `"${(l.firstName || '') + ' ' + (l.lastName || '')}"`,
        `"${l.phone || ''}"`,
        `"${l.email || ''}"`,
        `"${l.companyName || ''}"`,
        `"${l.city || ''}"`,
        `"${l.leadStatus || 'New'}"`,
        `"${l.interestedProduct || ''}"`
      ]);
      csvData = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    } else if (entity === 'clients') {
      const { ClientModel } = await import('../../models/client.model').catch(() => ({ ClientModel: null as any }));
      let clients = ClientModel ? await ClientModel.find({ isDeleted: { $ne: true } }).lean() : [];
      if (!clients.length) {
        clients = [
          { name: 'Aarogya Ayurveda', contact: 'Dr. Neha Verma', phone: '+91 98765 43210', city: 'Jaipur', type: 'Ayurveda Clinic', status: 'Active' },
          { name: 'Serene Resort', contact: 'Rahul Mehta', phone: '+91 98765 43211', city: 'Goa', type: 'Resort', status: 'Active' },
          { name: 'Healing Centre', contact: 'Dr. Priya Das', phone: '+91 98765 43212', city: 'Pune', type: 'Wellness Centre', status: 'Active' },
          { name: 'Wellness Spa', contact: 'Kavita Nair', phone: '+91 98765 43213', city: 'Kochi', type: 'Spa', status: 'Active' },
        ];
      }
      const headers = ['Name', 'Contact', 'Phone', 'City', 'Type', 'Status'];
      const rows = clients.map((c: any) => [
        `"${c.name || ''}"`,
        `"${c.contact || c.contactPerson || ''}"`,
        `"${c.phone || ''}"`,
        `"${c.city || ''}"`,
        `"${c.type || c.clientType || ''}"`,
        `"${c.status || 'Active'}"`
      ]);
      csvData = [headers.join(','), ...rows.map((r: any) => r.join(','))].join('\n');
    } else if (entity === 'users') {
      const { UserModel } = await import('../../models/user.model');
      const users = await UserModel.find({ isDeleted: { $ne: true } }).lean();
      const headers = ['ID', 'Name', 'Email', 'Role', 'Status'];
      const rows = users.map(u => [
        u._id,
        `"${u.name || ''}"`,
        `"${u.email || ''}"`,
        `"${u.role || ''}"`,
        `"Active"`
      ]);
      csvData = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    } else if (entity === 'purchase') {
      const { CrmPurchaseDocModel } = await import('../../models/crm/crm-purchase-doc.model');
      const docs = await CrmPurchaseDocModel.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).lean();
      const requestsDocs = docs.filter((d: any) => d.kind === 'request');
      const ordersDocs = docs.filter((d: any) => d.kind === 'order');
      const fmtInr = (val: number) => `₹${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      const requests = requestsDocs.map((d: any) => ({
        id: d.id,
        linkedTo: d.linkedTo || '-',
        material: d.title || d.payload?.material || 'Material',
        requestedBy: d.requestedBy || 'Amit Kumar',
        requiredDate: d.dueDate || d.date || '',
        estimate: fmtInr(d.totalAmount || 0),
        status: { label: d.status || 'Awaiting approval', tone: d.statusTone || 'warning', icon: d.statusIcon || 'clock' },
        action: d.payload?.action || 'Review',
      }));
      const purchaseOrders = ordersDocs.map((d: any) => ({
        id: d.id,
        vendor: d.vendor || d.supplier || '',
        linkedTo: d.linkedTo || '-',
        total: fmtInr(d.totalAmount || 0),
        orderDate: d.date || '',
        expected: d.dueDate || '',
        received: d.receivedSummary || '0% (0 / 0)',
        status: { label: d.status || 'Confirmed', tone: d.statusTone || 'success', icon: d.statusIcon || 'check' },
      }));
      const allData = [...requests, ...purchaseOrders];
      const headers = ['ID', 'Type', 'Material', 'RequestedBy', 'RequiredDate', 'EstimatedValue', 'Received', 'Status'];
      csvData = headers.join(',');
      csvData += '\n' + allData.map((row: any) => [
        row.id,
        row.id.startsWith('PO-') ? 'Order' : 'Request',
        row.material,
        row.requestedBy,
        row.requiredDate,
        row.estimate,
        row.received,
        row.status.label,
      ].join(','));
    } else if (entity === 'quotations') {
      const { QuotationModel } = await import('../../models/quotation.model');
      const quotes = await QuotationModel.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).lean();
      const headers = ['QuotationNo', 'Client', 'BusinessType', 'Value', 'Revision', 'Owner', 'Status'];
      const rows = quotes.map((q: any) => [
        `"${q.id || ''}"`,
        `"${q.client?.name || ''}"`,
        `"${q.businessType || 'Equipment'}"`,
        `"${q.totalAmount ?? 0}"`,
        `"Rev ${q.revision || 1}"`,
        `"${q.owner || ''}"`,
        `"${q.status || 'Draft'}"`,
      ]);
      csvData = [headers.join(','), ...rows.map((r: any) => r.join(','))].join('\n');
    } else if (entity === 'pipeline' || entity === 'opportunities') {
      const { OpportunityModel } = await import('../../models/opportunity.model');
      const opps = await OpportunityModel.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).lean();
      const headers = ['ID', 'Title', 'Client', 'Stage', 'Value', 'CloseDate', 'Owner'];
      const rows = opps.map((o: any) => [
        `"${o.id || o._id}"`,
        `"${o.title || ''}"`,
        `"${o.clientName || o.client || ''}"`,
        `"${o.stage || ''}"`,
        `"${o.value ?? o.estimatedValue ?? 0}"`,
        `"${o.expectedCloseDate || o.closeDate || ''}"`,
        `"${o.owner || ''}"`,
      ]);
      csvData = [headers.join(','), ...rows.map((r: any) => r.join(','))].join('\n');
    } else {
      csvData = 'ID,Record,Status,ExportDate\n1,Record-1,Active,' + new Date().toISOString() + '\n';
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${entity}-export-${Date.now()}.csv"`);
    return res.status(200).send('\uFEFF' + csvData);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Top-level aliases
crmRouter.get('/leads', getLeadsOverview);
crmRouter.get('/clients', getClientsOverview);
crmRouter.get('/opportunities', getPipeline);
crmRouter.get('/dashboard', getCompanyDashboard);

export default crmRouter;
