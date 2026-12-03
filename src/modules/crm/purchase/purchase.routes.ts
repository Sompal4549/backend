import { Router } from 'express';
import { CrmInventoryItemModel } from '../../../models/crm/crm-inventory.model';
import { CrmPurchaseDocModel } from '../../../models/crm/crm-purchase-doc.model';
import { successResponse } from '../../../utils/api-response';
import { generateDocumentNumber } from '../../../utils/document-series.util';
import { ensureInventorySeeded, ensurePurchaseSeeded } from '../crm-operations.service';

export const crmPurchaseRouter = Router();

function fmtInr(val: number) {
  return `₹${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

crmPurchaseRouter.get('/overview', async (_req, res) => {
  await ensurePurchaseSeeded();
  const docs = await CrmPurchaseDocModel.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).lean();

  const requestsDocs = docs.filter((d: any) => d.kind === 'request');
  const ordersDocs = docs.filter((d: any) => d.kind === 'order');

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

  const pendingApprovals = requestsDocs
    .filter((d: any) => /awaiting|pending/i.test(d.status))
    .map((d: any) => ({
      type: 'Purchase request',
      ref: d.id,
      amount: fmtInr(d.totalAmount || 0),
      requestedBy: d.requestedBy || 'Amit Kumar',
      approver: d.approver || 'Vijay Sharma',
    }));

  const commitments = ordersDocs.slice(0, 5).map((d: any) => ({
    vendor: d.vendor || d.supplier || 'Vendor',
    material: d.payload?.lines?.[0]?.name || 'Supplies',
    expected: d.dueDate || d.date || '',
    status: /delayed|late/i.test(d.status)
      ? { label: d.status, tone: 'danger', icon: 'alert' }
      : { label: d.status || 'Confirmed', tone: 'success', icon: 'check' },
  }));

  successResponse(
    res,
    {
      kpis: {
        openRequests: requestsDocs.length,
        approvalPending: pendingApprovals.length,
        openPOs: ordersDocs.length,
        deliveriesLate: requestsDocs.filter((d: any) => /delayed/i.test(d.status)).length,
      },
      requests,
      commitments,
      approvals: pendingApprovals,
      purchaseOrders,
    },
    'Purchase overview retrieved'
  );
});

crmPurchaseRouter.post('/requests', async (req, res) => {
  await ensurePurchaseSeeded();
  const body = req.body || {};
  const id = body.id || generateDocumentNumber('purchase request', Math.floor(Math.random() * 800 + 100));
  const saved = await CrmPurchaseDocModel.findOneAndUpdate(
    { id },
    {
      id,
      kind: 'request',
      status: body.status || 'Awaiting approval',
      statusTone: 'warning',
      statusIcon: 'clock',
      title: body.material || body.lines?.[0]?.name || 'Purchase Request',
      linkedTo: body.relatedJob || body.linkedJob || '-',
      requestedBy: body.requestedBy || 'Staff',
      department: body.department || 'Production',
      warehouse: body.warehouse || 'WH-A',
      date: body.requestDate || new Date().toISOString().slice(0, 10),
      dueDate: body.requiredDate || '',
      totalAmount: Number(body.totalAmount || 0),
      payload: { ...body, id },
      isDeleted: false,
    },
    { upsert: true, new: true }
  );
  successResponse(res, saved, 'Purchase request saved', 201);
});

crmPurchaseRouter.post('/orders', async (req, res) => {
  await ensurePurchaseSeeded();
  const body = req.body || {};
  const id = body.id || generateDocumentNumber('purchase order', Math.floor(Math.random() * 800 + 100));
  const saved = await CrmPurchaseDocModel.findOneAndUpdate(
    { id },
    {
      id,
      kind: 'order',
      status: body.status || 'Confirmed',
      statusTone: 'success',
      statusIcon: 'check',
      vendor: body.supplier || body.vendor || '',
      supplier: body.supplier || body.vendor || '',
      linkedTo: body.linkedJob || body.fromRequest || '',
      warehouse: body.deliverTo || 'WH-A',
      date: body.poDate || new Date().toISOString().slice(0, 10),
      dueDate: body.dueDate || '',
      totalAmount: Number(body.total || body.totalAmount || 0),
      receivedSummary: body.received || '0% (0 / 0)',
      payload: { ...body, id },
      isDeleted: false,
    },
    { upsert: true, new: true }
  );
  successResponse(res, saved, 'Purchase order saved', 201);
});

crmPurchaseRouter.post('/vendors', async (req, res) => {
  await ensurePurchaseSeeded();
  const body = req.body || {};
  const id = body.id || `VND-${Math.floor(Math.random() * 800 + 100)}`;
  const saved = await CrmPurchaseDocModel.findOneAndUpdate(
    { id },
    {
      id,
      kind: 'vendor',
      status: body.status || 'Active',
      vendor: body.name || '',
      supplier: body.name || '',
      payload: { ...body, id },
      isDeleted: false,
    },
    { upsert: true, new: true }
  );
  successResponse(res, saved, 'Vendor saved', 201);
});

crmPurchaseRouter.get('/requests/new', (_req, res) => {
  successResponse(
    res,
    {
      id: generateDocumentNumber('purchase request', Math.floor(Math.random() * 800 + 100)),
      requestDate: new Date().toISOString().slice(0, 10),
      requiredDate: '',
      priority: 'High',
      requestedBy: 'Mohit Gupta',
      department: 'Production',
      relatedJob: '',
      warehouse: 'WH-A',
      vendor: '',
      reason: '',
      lines: [],
      attachments: [],
      notes: '',
    },
    'New purchase request draft'
  );
});

crmPurchaseRouter.get('/orders/new', (_req, res) => {
  successResponse(
    res,
    {
      id: generateDocumentNumber('purchase order', Math.floor(Math.random() * 800 + 100)),
      poDate: new Date().toISOString().slice(0, 10),
      dueDate: '',
      approvalStatus: 'Draft',
      workflow: 'Super Admin',
      fromRequest: '',
      linkedJob: '',
      purpose: 'Stock replenishment',
      supplier: '',
      contact: '',
      phone: '',
      email: '',
      deliverTo: 'WH-A – Ghaziabad',
      deliveryAddress: 'ENSIS Warehouse – WH-A\nGhaziabad, Uttar Pradesh',
      lines: [],
      subtotal: 0,
      gst: 0,
      total: 0,
      leadTime: '3-5 working days',
      paymentTerms: '50% advance, balance against delivery',
      terms: '',
      paymentSplit: [
        { label: '50% advance', percent: 50 },
        { label: '50% after receipt', percent: 50 },
      ],
      linkToJob: true,
      forStock: true,
      attachments: [],
      notes: '',
    },
    'New purchase order draft'
  );
});

crmPurchaseRouter.get('/vendors/new', (_req, res) => {
  successResponse(
    res,
    {
      id: `VND-${Math.floor(Math.random() * 800 + 100)}`,
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      city: '',
      category: '',
      gstin: '',
      pan: '',
      rating: '4.5 / 5',
      paymentTerms: '30 Days Net',
    },
    'New vendor draft'
  );
});

crmPurchaseRouter.get('/receipts/new', (_req, res) => {
  successResponse(
    res,
    {
      id: `GRN-2026-${Math.floor(Math.random() * 800 + 100)}`,
      poId: '',
      source: 'Purchase Order',
      poNumber: '',
      vendor: '',
      date: new Date().toISOString().slice(0, 10),
      receivedDate: new Date().toISOString().slice(0, 10),
      challanNo: '',
      vehicleNo: '',
      receivedBy: '',
      receiver: '',
      warehouse: 'WH-A',
      invoiceNo: '',
      reference: '',
      lines: [],
      rejectionReason: '',
      attachments: [],
      storageLocation: 'Rack A1',
      status: 'Draft',
    },
    'New GRN draft'
  );
});

crmPurchaseRouter.get('/receipts/:id', async (req, res) => {
  await ensurePurchaseSeeded();
  const doc =
    (await CrmPurchaseDocModel.findOne({ id: req.params.id, kind: 'grn' }).lean<any>()) ||
    (await CrmPurchaseDocModel.findOne({ kind: 'grn' }).lean<any>());
  successResponse(res, { ...(doc?.payload || {}), id: req.params.id }, 'GRN details retrieved');
});

crmPurchaseRouter.get('/inventory/snapshot', async (_req, res) => {
  await ensureInventorySeeded();
  const items = await CrmInventoryItemModel.find({ isDeleted: { $ne: true } }).lean();
  const totalVal = items.reduce((s: number, i: any) => s + Number(i.onHand || 0) * Number(i.unitCost || 0), 0);

  successResponse(
    res,
    {
      warehouse: 'WH-A Ghaziabad',
      updatedAt: new Date().toISOString(),
      totalValuation: fmtInr(totalVal),
      warehouses: ['WH-A', 'WH-B', 'Showroom'],
      racks: ['A1', 'A2', 'A3', 'B1', 'B2'],
      jobs: [
        { id: 'JB0090', salesOrder: 'SO0090' },
        { id: 'JB0086', salesOrder: 'SO0086' },
      ],
      items: items.map((i: any) => ({
        sku: i.sku,
        name: i.name,
        unit: i.unit,
        unitCost: i.unitCost,
        locations: i.locations || [{ warehouse: i.primaryLocation || 'WH-A', rack: 'A1', onHand: i.onHand, reserved: i.reserved, reservations: [] }],
      })),
    },
    'Stock snapshot retrieved'
  );
});

export default crmPurchaseRouter;
