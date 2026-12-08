import { Request, Response } from 'express';
import { DropdownOptionModel, DropdownListMetaModel } from '../models/dropdown-option.model';
import { successResponse } from '../utils/api-response';
import { asyncHandler } from '../utils/async-handler';
import { AppError } from '../utils/app-error';
import { AuthRequest } from '../middlewares/auth.middleware';
import { isObjectIdString } from '../utils/object-id';

/*
 * Admin-managed website and CRM dropdowns (ensis-admin lib/dropdownsApi.ts).
 * Every list the admin can manage is defined here with its built-in options. The first
 * time a list is read, its built-in options are copied into the database; from then on
 * the database is the source of truth.
 */

interface DropdownListDefinition {
  name: string;
  group: string;
  usedIn: string[];
  defaults: string[];
}

export const DROPDOWN_LISTS: Record<string, DropdownListDefinition> = {
  gender: { name: 'Gender', group: 'Shared', usedIn: ['Contact', 'User Profile'], defaults: ['Male', 'Female', 'Other'] },
  'yes-no': { name: 'Yes / No', group: 'Shared', usedIn: ['Forms', 'Enquiries'], defaults: ['Yes', 'No'] },
  'project-type': {
    name: 'Project Type',
    group: 'Enquiries',
    usedIn: ['Enquiry Form'],
    defaults: ['New Clinic Setup', 'Resort / Spa Setup', 'Hospital Upgrade', 'Equipment Purchase', 'Custom Design'],
  },
  'enquiry-source': {
    name: 'Enquiry Source',
    group: 'Enquiries',
    usedIn: ['Enquiry Management'],
    defaults: ['Website Form', 'Chatbot', 'Direct Call', 'WhatsApp', 'Referral'],
  },
  'careers-current-location': {
    name: 'Current Location',
    group: 'Careers',
    usedIn: ['Careers Application Form'],
    defaults: ['Delhi, NCR', 'Noida', 'Gurugram', 'Ghaziabad', 'Faridabad', 'Other'],
  },
  // Stall Type and Open Sides choices for the Events & Stalls manager
  'exhibitor-stall-type': {
    name: 'Stall Type',
    group: 'Book a Stand',
    usedIn: ['Stall & rate setup'],
    defaults: ['Shell Scheme', 'Bare Space'],
  },
  'stall-pl-scheme': {
    name: 'Stall Open Sides (PL Scheme)',
    group: 'Book a Stand',
    usedIn: ['Stall setup'],
    defaults: ['One Side Open', 'Two Sides Open', 'Three Sides Open', 'Four Sides Open'],
  },
  // CRM master data used by lead, opportunity, client and quotation forms.
  interests: {
    name: 'Lead Interests', group: 'CRM', usedIn: ['Leads'],
    defaults: ['Panchkarma Clinic Setup', 'Clinic Setup', 'Spa Setup', 'Equipment', 'Turnkey Project', 'Consultancy'],
  },
  leadSources: {
    name: 'Lead Sources', group: 'CRM', usedIn: ['Leads'],
    defaults: ['Referral', 'Website', 'Social Media', 'LinkedIn', 'Meta Ads', 'Google Ads', 'WhatsApp', 'Excel Import', 'Existing Database'],
  },
  contactTypes: {
    name: 'Contact Types', group: 'CRM', usedIn: ['Leads'],
    defaults: ['Ayurveda Clinic', 'Hospital', 'Resort', 'Spa', 'Wellness Centre', 'Retreat', 'Individual'],
  },
  clientTypes: {
    name: 'Client Types', group: 'CRM', usedIn: ['Clients'],
    defaults: ['Ayurveda Clinic', 'Clinic', 'Resort', 'Spa', 'Wellness Centre', 'Retreat', 'Hospital'],
  },
  cities: {
    name: 'Cities', group: 'CRM', usedIn: ['Leads'],
    defaults: ['Jaipur', 'Goa', 'Pune', 'Kochi', 'Delhi', 'Ahmedabad', 'Mumbai', 'Bengaluru'],
  },
  countries: { name: 'Countries', group: 'CRM', usedIn: ['Leads', 'Clients'], defaults: ['India', 'Nepal', 'Sri Lanka', 'UAE'] },
  salesTeams: { name: 'Sales Teams', group: 'CRM', usedIn: ['Leads', 'Opportunities'], defaults: ['Turnkey Sales', 'Equipment Sales', 'Consultancy'] },
  businessTypes: { name: 'Business Types', group: 'CRM', usedIn: ['Opportunities'], defaults: ['Equipment Sales', 'Turnkey', 'Consultancy'] },
  clientBusinessTypes: { name: 'Client Business Types', group: 'CRM', usedIn: ['Clients', 'Quotations'], defaults: ['Equipment', 'Turnkey', 'Consultancy'] },
  leadStages: { name: 'Lead Stages', group: 'CRM', usedIn: ['Leads'], defaults: ['New', 'Contacted', 'Qualified', 'Quotation Sent', 'Negotiation'] },
  opportunityStages: { name: 'Opportunity Stages', group: 'CRM', usedIn: ['Opportunities'], defaults: ['Requirement Assessment', 'Proposal Preparation', 'Quotation Sent', 'Negotiation'] },
  followUpTypes: { name: 'Follow-up Types', group: 'CRM', usedIn: ['Leads', 'Activities'], defaults: ['Call', 'WhatsApp', 'Email', 'Meeting', 'Site Visit'] },
  nextActions: { name: 'Next Actions', group: 'CRM', usedIn: ['Opportunities'], defaults: ['Call', 'WhatsApp', 'Email', 'Meeting', 'Prepare BOQ', 'Send Quotation'] },
  paymentTerms: {
    name: 'Payment Terms', group: 'CRM', usedIn: ['Clients', 'Quotations'],
    defaults: ['50% advance, balance before dispatch', '100% advance', '30% advance, 70% on delivery', 'Net 30 days'],
  },
  clientStatuses: { name: 'Client Statuses', group: 'CRM', usedIn: ['Clients'], defaults: ['Active', 'Inactive', 'On hold'] },
  timezones: { name: 'Timezones', group: 'CRM', usedIn: ['Activities', 'Opportunities'], defaults: ['IST'] },
  reminders: { name: 'Reminders', group: 'CRM', usedIn: ['Activities'], defaults: ['30 minutes before', '1 hour before', '1 day before', 'No reminder'] },
  directions: { name: 'Activity Directions', group: 'CRM', usedIn: ['Activities'], defaults: ['Outbound', 'Inbound'] },
  activityOutcomes: {
    name: 'Activity Outcomes', group: 'CRM', usedIn: ['Activities'],
    defaults: ['Connected – discussed requirements', 'Connected – requested quotation', 'No answer', 'Call back later', 'Not interested'],
  },
  'payment-modes': { name: 'Payment Modes', group: 'CRM', usedIn: ['Accounts', 'Billing'], defaults: ['NEFT', 'RTGS', 'IMPS', 'UPI', 'Cheque', 'Cash', 'Bank Transfer', 'Card'] },
  'expense-types': { name: 'Expense Types', group: 'CRM', usedIn: ['Accounts'], defaults: ['Employee Reimbursement', 'Company Paid', 'Petty Cash'] },
  'expense-categories': { name: 'Expense Categories', group: 'CRM', usedIn: ['Accounts'], defaults: ['Travel & Site Visit', 'Food & Stay', 'Fuel', 'Office Supplies', 'Courier', 'Repairs'] },
  'bank-accounts': { name: 'Bank Accounts', group: 'CRM', usedIn: ['Accounts'], defaults: ['HDFC', 'ICICI', 'Cash'] },
  'crm-units': { name: 'Units / Quantity Units', group: 'CRM', usedIn: ['Billing', 'Production', 'Purchase'], defaults: ['Nos', 'Pcs', 'Sqm', 'Sqft', 'Set', 'Box', 'Kg', 'Ltr', 'Mtr', 'L.S.'] },
  'branches': { name: 'Branches / Locations', group: 'CRM', usedIn: ['Account', 'Accounts', 'Team'], defaults: ['Ghaziabad', 'Noida', 'Jaipur'] },
  'office-request-categories': { name: 'Office Request Categories', group: 'CRM', usedIn: ['Team'], defaults: ['Maintenance', 'Equipment', 'Stationery', 'IT support', 'Housekeeping'] },
  'gst-rates': { name: 'GST / Tax Rates (%)', group: 'CRM', usedIn: ['Billing', 'Purchase', 'Estimates'], defaults: ['0', '5', '12', '18', '28'] },
  'estimate-statuses': { name: 'Estimate Statuses', group: 'CRM', usedIn: ['Estimates'], defaults: ['Draft', 'Sent', 'Accepted', 'Invoiced', 'Cancelled'] },
  'credit-note-copy-types': { name: 'Credit Note Copy Types', group: 'CRM', usedIn: ['Credit Notes'], defaults: ['ORIGINAL COPY'] },
  'debit-note-copy-types': { name: 'Debit Note Copy Types', group: 'CRM', usedIn: ['Debit Notes'], defaults: ['ORIGINAL COPY'] },
  'invoice-copy-types': { name: 'Invoice Copy Types', group: 'CRM', usedIn: ['Invoices'], defaults: ['ORIGINAL INVOICE'] },
  'credit-note-reasons': {
    name: 'Credit Note Reasons', group: 'CRM', usedIn: ['Credit Notes'],
    defaults: ['Sales Return', 'Post-Sale Discount', 'Deficiency in Service', 'Price / Rate Difference', 'Correction in Invoice', 'Quantity Shortage / Damage', 'Other'],
  },
  'debit-note-reasons': {
    name: 'Debit Note Reasons', group: 'CRM', usedIn: ['Debit Notes'],
    defaults: ['Price / Rate Revision', 'Additional Charges / Freight', 'Quantity Excess', 'Tax Difference', 'Correction in Invoice', 'Other'],
  },
  'project-types': { name: 'Project Types', group: 'CRM', usedIn: ['Projects'], defaults: ['Turnkey', 'Equipment', 'Consultancy', 'Interior'] },
  'project-stages': { name: 'Project Stages', group: 'CRM', usedIn: ['Projects'], defaults: [] },
  'production-workshops': { name: 'Production Workshops', group: 'CRM', usedIn: ['Production'], defaults: ['Ghaziabad', 'Noida', 'Jaipur'] },
  'production-operations': { name: 'Production Operations', group: 'CRM', usedIn: ['Production'], defaults: ['Cutting', 'Assembly', 'Finishing', 'Test', 'QC'] },
  'task-priorities': { name: 'Task Priorities', group: 'CRM', usedIn: ['Tasks', 'Production', 'Purchase'], defaults: ['Low', 'Medium', 'High', 'Urgent'] },
  'task-statuses': { name: 'Task Statuses', group: 'CRM', usedIn: ['Tasks'], defaults: ['Draft', 'Assigned', 'In Progress', 'Blocked', 'Submitted'] },
  warehouses: { name: 'Warehouses', group: 'CRM', usedIn: ['Inventory', 'Purchase'], defaults: ['WH-A', 'WH-B'] },
  'purchase-departments': { name: 'Purchase Departments', group: 'CRM', usedIn: ['Purchase'], defaults: ['Production', 'Projects', 'Service', 'Office Admin'] },
  'stock-issue-reasons': { name: 'Stock Issue Reasons', group: 'CRM', usedIn: ['Inventory'], defaults: ['Production', 'Project site', 'Service / repair', 'Sample'] },
  'stock-adjustment-reasons': { name: 'Stock Adjustment Reasons', group: 'CRM', usedIn: ['Inventory'], defaults: ['Cyclecount shortage', 'Cyclecount excess', 'Damaged / expired', 'Data entry correction'] },
  departments: { name: 'Departments', group: 'CRM', usedIn: ['Team', 'Tasks', 'Accounts'], defaults: ['Sales', 'Production', 'Purchase', 'Accounts', 'Projects', 'Service', 'Office Admin'] },
  'leave-categories': { name: 'Leave Categories', group: 'CRM', usedIn: ['Team'], defaults: ['Casual Leave', 'Sick Leave'] },
  'service-types': { name: 'Service Types', group: 'CRM', usedIn: ['Service'], defaults: ['Remote', 'On-site', 'Engineer visit'] },
  'service-categories': { name: 'Service Ticket Categories', group: 'CRM', usedIn: ['Service'], defaults: ['Diagnosis', 'Repair', 'Preventive maintenance', 'Installation', 'Training'] },
  'job-order-approval-statuses': { name: 'Job Order Approval Statuses', group: 'CRM', usedIn: ['Job Orders'], defaults: ['Pending', 'Approved', 'Rejected', 'Returned'] },
};

const LIST_KEYS = Object.keys(DROPDOWN_LISTS);
const isDropdownList = (key: unknown): key is string =>
  typeof key === 'string' && Object.prototype.hasOwnProperty.call(DROPDOWN_LISTS, key);

const listParam = (value: unknown): string => {
  if (!isDropdownList(value)) throw new AppError(400, `Unknown dropdown list "${String(value)}"`);
  return value;
};

const optionId = (value: unknown): string => {
  if (!isObjectIdString(value)) throw new AppError(400, 'Invalid option id');
  return String(value);
};

const text = (value: unknown, field: string, max = 200): string => {
  if (typeof value !== 'string' || !value.trim()) throw new AppError(400, `${field} is required`);
  if (value.trim().length > max) throw new AppError(400, `${field} must be ${max} characters or fewer`);
  return value.trim();
};

const rethrowDuplicate = (error: any): never => {
  if (error?.code === 11000) throw new AppError(409, 'This value already exists in the list');
  throw error;
};

// Lists whose defaults are known to be in the database (saves a lookup per request)
const seededLists = new Set<string>();

/** Copies a list's built-in options into the database once. */
const ensureDefaults = async (lists: string[]) => {
  for (const list of lists) {
    if (seededLists.has(list)) continue;
    await DropdownListMetaModel.updateOne({ list }, { $setOnInsert: { list } }, { upsert: true }).catch((error: any) => {
      if (error?.code !== 11000) throw error; // a parallel request created it first
    });
    // Only the request that sets defaultsSeededAt copies the defaults
    const claim = await DropdownListMetaModel.updateOne(
      { list, defaultsSeededAt: { $exists: false } },
      { $set: { defaultsSeededAt: new Date() } }
    );
    if (claim.modifiedCount === 1) {
      const docs = DROPDOWN_LISTS[list].defaults.map((label, order) => ({ list, label, value: label, parentValue: '', order }));
      await DropdownOptionModel.insertMany(docs, { ordered: false }).catch((error: any) => {
        if (error?.code !== 11000) throw error;
      });
    }
    seededLists.add(list);
  }
};

export const ensureDropdownDefaults = ensureDefaults;

/** Records the signed-in admin as the last one to change a list. */
const touchList = async (req: AuthRequest, list: string) => {
  const user = req.user as { name?: string; email?: string } | undefined;
  await DropdownListMetaModel.updateOne(
    { list },
    { $set: { updatedBy: user?.name || user?.email || 'Admin', updatedAt: new Date() } },
    { upsert: true }
  );
};

const PUBLIC_FIELDS = 'label value parentValue -_id';

/* ------------------------------ Public ------------------------------ */

// GET /dropdowns?lists=gender,yes-no → { gender: [...], 'yes-no': [...] } (all lists when omitted)
export const getDropdowns = asyncHandler(async (req: Request, res: Response) => {
  const requested =
    typeof req.query.lists === 'string' && req.query.lists.trim()
      ? req.query.lists.split(',').map((key) => key.trim()).filter(Boolean)
      : LIST_KEYS;
  const known = requested.filter(isDropdownList);
  await ensureDefaults(known);

  const options = await DropdownOptionModel.find({ list: { $in: known }, isActive: true })
    .sort({ order: 1, createdAt: 1 })
    .select(`list ${PUBLIC_FIELDS}`)
    .lean();

  // Unknown keys get an empty list so the website falls back to its own options
  const grouped: Record<string, unknown[]> = Object.fromEntries(requested.map((key) => [key, []]));
  for (const { list, ...option } of options as any[]) grouped[list].push(option);
  successResponse(res, grouped, 'Dropdowns fetched successfully');
});

// GET /dropdowns/:list?parent=<value>
export const getDropdown = asyncHandler(async (req: Request, res: Response) => {
  const list = req.params.list;
  if (!isDropdownList(list)) {
    successResponse(res, [], 'Dropdown fetched successfully');
    return;
  }
  await ensureDefaults([list]);
  const filter: Record<string, unknown> = { list, isActive: true };
  if (typeof req.query.parent === 'string') filter.parentValue = req.query.parent;
  const options = await DropdownOptionModel.find(filter).sort({ order: 1, createdAt: 1 }).select(PUBLIC_FIELDS).lean();
  successResponse(res, options, 'Dropdown fetched successfully');
});

/* ------------------------------ Admin ------------------------------ */

// GET /dropdowns/admin/lists
export const getAdminLists = asyncHandler(async (_req: Request, res: Response) => {
  await ensureDefaults(LIST_KEYS);
  const [counts, metas] = await Promise.all([
    DropdownOptionModel.aggregate([
      { $group: { _id: '$list', total: { $sum: 1 }, active: { $sum: { $cond: ['$isActive', 1, 0] } } } },
    ]),
    DropdownListMetaModel.find().select('list updatedBy updatedAt -_id').lean(),
  ]);
  const byList = Object.fromEntries(counts.map((c: any) => [c._id, c]));
  const metaByList = Object.fromEntries(metas.map((m: any) => [m.list, m]));

  const lists = Object.entries(DROPDOWN_LISTS).map(([key, { name, group, usedIn }]) => ({
    key,
    name,
    group,
    usedIn,
    total: byList[key]?.total ?? 0,
    active: byList[key]?.active ?? 0,
    updatedBy: metaByList[key]?.updatedBy || null,
    updatedAt: metaByList[key]?.updatedAt ?? null,
  }));
  successResponse(res, lists, 'Dropdown lists retrieved');
});

// GET /dropdowns/admin/options?list=<key> → all options, inactive included
export const getAdminOptions = asyncHandler(async (req: Request, res: Response) => {
  const list = listParam(req.query.list);
  await ensureDefaults([list]);
  const options = await DropdownOptionModel.find({ list }).sort({ parentValue: 1, order: 1, createdAt: 1 }).lean();
  successResponse(res, options, 'Dropdown options retrieved');
});

// POST /dropdowns/admin/options { list, label, value?, parentValue?, isActive? }
export const createOption = asyncHandler(async (req: AuthRequest, res: Response) => {
  const body = req.body ?? {};
  const list = listParam(body.list);
  await ensureDefaults([list]);
  const label = text(body.label, 'Label');
  const value = body.value === undefined || body.value === '' ? label : text(body.value, 'Value');
  const parentValue = typeof body.parentValue === 'string' ? body.parentValue.trim() : '';

  let order = Number(body.order);
  if (body.order === undefined || !Number.isFinite(order)) {
    const last = await DropdownOptionModel.findOne({ list, parentValue }).sort({ order: -1 }).select('order').lean();
    order = (last?.order ?? -1) + 1;
  }

  const option = await DropdownOptionModel.create({
    list,
    label,
    value,
    parentValue,
    order,
    isActive: body.isActive === undefined ? true : Boolean(body.isActive),
  }).catch(rethrowDuplicate);
  await touchList(req, list);
  successResponse(res, option, 'Option created', 201);
});

// PATCH /dropdowns/admin/options/:id
export const updateOption = asyncHandler(async (req: AuthRequest, res: Response) => {
  const option = await DropdownOptionModel.findById(optionId(req.params.id));
  if (!option) throw new AppError(404, 'Option not found');

  const body = req.body ?? {};
  if (body.list !== undefined && body.list !== option.list) {
    throw new AppError(400, 'An option cannot be moved to another list');
  }
  if (body.label !== undefined) option.label = text(body.label, 'Label');
  if (body.value !== undefined) option.value = text(body.value, 'Value');
  if (body.parentValue !== undefined) option.parentValue = typeof body.parentValue === 'string' ? body.parentValue.trim() : '';
  if (body.order !== undefined) {
    if (!Number.isFinite(Number(body.order))) throw new AppError(400, 'Order must be a number');
    option.order = Number(body.order);
  }
  if (body.isActive !== undefined) option.isActive = Boolean(body.isActive);

  await option.save().catch(rethrowDuplicate);
  await touchList(req, option.list);
  successResponse(res, option, 'Option updated');
});

// DELETE /dropdowns/admin/options/:id
export const deleteOption = asyncHandler(async (req: AuthRequest, res: Response) => {
  const option = await DropdownOptionModel.findByIdAndDelete(optionId(req.params.id));
  if (!option) throw new AppError(404, 'Option not found');
  await touchList(req, option.list);
  successResponse(res, null, 'Option deleted');
});

// PUT /dropdowns/admin/lists/:list/order { ids: [...] } → first id gets order 0
export const reorderOptions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const list = listParam(req.params.list);
  const ids = req.body?.ids;
  if (!Array.isArray(ids) || !ids.length || !ids.every(isObjectIdString)) {
    throw new AppError(400, 'ids must be a non-empty array of option ids');
  }
  const found = await DropdownOptionModel.countDocuments({ _id: { $in: ids }, list });
  if (found !== new Set(ids.map(String)).size) throw new AppError(400, 'Every id must belong to this list');

  await DropdownOptionModel.bulkWrite(
    ids.map((id: string, index: number) => ({ updateOne: { filter: { _id: id, list }, update: { $set: { order: index } } } }))
  );
  await touchList(req, list);
  const options = await DropdownOptionModel.find({ list }).sort({ parentValue: 1, order: 1 }).lean();
  successResponse(res, options, 'Order saved');
});
