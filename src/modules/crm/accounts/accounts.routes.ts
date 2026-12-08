import { Router, type Request } from 'express';
import { successResponse } from '../../../utils/api-response';
import { inPeriod, isOverdue, optionMatch, readQuery, textMatch, textMatchKey } from '../crm-filters';
import { ClientModel } from '../../../models/client.model';
import { TaxInvoiceModel } from '../../../models/tax-invoice.model';
import { InvoiceModel } from '../../../models/invoice.model';
import { CreditNoteModel } from '../../../models/credit-note.model';
import { DebitNoteModel } from '../../../models/debit-note.model';
import {
  findStoredRecord,
  getStoredAccountsLedger,
  persistWorkflowInvoice,
  recordCustomerReceipt,
  recordExpense,
  recordVendorPayment,
} from './accounts-ledger.service';
import { readIdempotencyKey, runIdempotent } from '../idempotency.util';

export const crmAccountsRouter = Router();

function defaultDueDate(invoiceDate: unknown, createdAt: unknown): string {
  const date = new Date(String(invoiceDate || createdAt || new Date().toISOString()));
  if (Number.isNaN(date.getTime())) return new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  date.setDate(date.getDate() + 7);
  return date.toISOString().slice(0, 10);
}

async function getAccountsOverview() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [taxInvoices, invoices, clients, ledger] = await Promise.all([
    TaxInvoiceModel.find({ isDeleted: { $ne: true } }).lean(),
    InvoiceModel.find({}).lean() as any,
    ClientModel.find({ isDeleted: { $ne: true } }).select('name').lean(),
    getStoredAccountsLedger(),
  ]);

  // Build client lookup for ID -> name
  const clientNames = new Map<string, string>();
  for (const c of clients) if (c._id && c.name) clientNames.set(c._id.toString(), c.name);

  // Combine all receivable-like documents
  type ReceivableRow = {
    invoice: string;
    client: string;
    value: number;
    received: number;
    outstanding: number;
    dueDate: Date | string;
    status: { label: string; tone: string };
  };

  const allReceivables: ReceivableRow[] = [];

  // Tax Invoices
  for (const ti of taxInvoices) {
    const client = ti.client ? clientNames.get(ti.client.toString()) || ti.buyer?.name || 'Unknown' : ti.buyer?.name || 'Unknown';
    const grandTotal = ti.grandTotal || 0;
    // Tax invoices don't track partial payments directly; treat as outstanding if not 'Paid'
    const invoiceReferences = [String(ti.invoiceNo || ''), String(ti.code || '')];
    const receiptAllocated = ledger.receipts
      .filter((receipt) => receipt.status !== 'Draft')
      .reduce((total, receipt) => total + (receipt.allocations || []).reduce((sum: number, allocation: any) =>
        invoiceReferences.includes(String(allocation?.invoiceId || '').trim()) ? sum + (Number(allocation.allocate) || 0) : sum, 0), 0);
    const recordedPaid = Number(ti.paymentReceived) || 0;
    const received = ti.status === 'Paid' && recordedPaid === 0 ? grandTotal : Math.min(grandTotal, Math.max(recordedPaid, receiptAllocated));
    const outstanding = Math.max(0, grandTotal - received);
    const dueDate = new Date(ti.dueDate || defaultDueDate(ti.invoiceDate, ti.createdAt));
    let status: ReceivableRow['status'] = { label: 'Paid', tone: 'success' };
    if (outstanding > 0 && (ti.status === 'Overdue' || dueDate < now)) status = { label: 'Overdue', tone: 'danger' };
    else if (outstanding > 0 && (ti.status === 'Partially Paid' || received > 0)) status = { label: 'Part paid', tone: 'warning' };
    else if (outstanding > 0) status = { label: 'Outstanding', tone: 'accent' };
    allReceivables.push({
      invoice: ti.invoiceNo || ti.code,
      client,
      value: grandTotal,
      received,
      outstanding,
      dueDate: dueDate.toISOString().slice(0, 10),
      status,
    });
  }

  // Invoices
  for (const inv of invoices) {
    const client = inv.billingAddress?.name || 'Unknown';
    const total = inv.totalAmount || 0;
    const received = inv.paymentReceived || 0;
    const outstanding = total - received;
    const dueDate = inv.dueDate ? new Date(inv.dueDate) : new Date(defaultDueDate(inv.createdAt, inv.createdAt));
    let status: ReceivableRow['status'] = { label: 'Paid', tone: 'success' };
    if (outstanding > 0) {
      if (dueDate < now) status = { label: 'Overdue', tone: 'danger' };
      else if (received > 0) status = { label: 'Part paid', tone: 'warning' };
      else status = { label: 'Outstanding', tone: 'accent' };
    }
    allReceivables.push({
      invoice: inv.invoiceNumber,
      client,
      value: total,
      received,
      outstanding,
      dueDate: dueDate.toISOString().slice(0, 10),
      status,
    });
  }

  // Sort by due date
  allReceivables.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  // KPIs
  const totalReceivables = allReceivables.reduce((sum, r) => sum + r.value, 0);
  const totalOutstanding = allReceivables.reduce((sum, r) => sum + r.outstanding, 0);
  const overdueOutstanding = allReceivables.filter(r => r.status.label === 'Overdue').reduce((sum, r) => sum + r.outstanding, 0);
  const overdueShare = totalReceivables > 0 ? Math.round((overdueOutstanding / totalReceivables) * 100) : 0;

  // Receipts are the event-level source of truth; invoice balances mirror these allocations.
  const receiptCollectionsMtd = ledger.receipts
    .filter((r) => r.status !== 'Draft' && new Date(r.dateTime || r.createdAt) >= startOfMonth && new Date(r.dateTime || r.createdAt) <= now)
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const collectionsMtd = receiptCollectionsMtd;

  // Expenses MTD from stored expenses
  const expensesMtd = ledger.expenses
    .filter((e) => e.status !== 'Draft' && new Date(e.date || e.createdAt) >= startOfMonth)
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  // Format currency helper
  const fmt = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // Build receivables for response (top 10 by due date)
  const topReceivables = allReceivables.slice(0, 10).map((r) => ({
    invoice: r.invoice,
    client: r.client,
    value: fmt(r.value),
    received: fmt(r.received),
    outstanding: fmt(r.outstanding),
    dueDate: r.dueDate instanceof Date ? r.dueDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : r.dueDate,
    status: r.status,
  }));

  // Live pending approvals from stored expenses & vendor payments
  const pendingExpenses = ledger.expenses.filter((e) => e.status === 'Pending approval');
  const pendingExpensesTotal = pendingExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const pendingVendor = ledger.vendorPayments.filter((p) => p.status === 'Pending approval');
  const pendingVendorTotal = pendingVendor.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const approvals = [
    {
      key: 'expenses',
      title: `${pendingExpenses.length} expenses pending approval`,
      lines: [`Total value: ${fmt(pendingExpensesTotal)}`],
      count: pendingExpenses.length,
    },
    {
      key: 'vendor',
      title: `${pendingVendor.length} vendor payments awaiting approval`,
      lines: [`Supplier: ${pendingVendor[0]?.vendor || '—'}`, fmt(pendingVendorTotal)],
      count: pendingVendor.length,
    },
  ];

  // Cash & bank net balances computed from receipts vs payments/expenses
  let cashTotal = 0;
  let bankTotal = 0;
  for (const r of ledger.receipts) {
    if (r.status === 'Draft') continue;
    const amt = Number(r.amount) || 0;
    if (String(r.bankAccount || '').toLowerCase().includes('cash') || r.method === 'Cash') cashTotal += amt;
    else bankTotal += amt;
  }
  for (const p of ledger.vendorPayments) {
    if (p.status === 'Draft') continue;
    const amt = Number(p.amount) || 0;
    if (String(p.fromAccount || '').toLowerCase().includes('cash') || p.mode === 'Cash') cashTotal -= amt;
    else bankTotal -= amt;
  }
  for (const e of ledger.expenses) {
    if (e.status === 'Draft') continue;
    const amt = Number(e.amount) || 0;
    if (e.mode === 'Cash') cashTotal -= amt;
    else bankTotal -= amt;
  }

  const balances = [
    { key: 'cash', label: 'Cash (Petty Cash)', amount: fmt(cashTotal) },
    { key: 'bank', label: 'Bank (HDFC - 9876)', amount: fmt(bankTotal) },
  ];
  const totalBalance = fmt(cashTotal + bankTotal);

  // Recent transactions from stored ledger entries + invoice payments
  const ledgerTxns = [
    ...ledger.receipts.map((r) => ({
      id: `txn-${r.id}`,
      _sortAt: new Date(r.dateTime || r.createdAt).getTime(),
      date: formatAtShort(r.dateTime || r.createdAt),
      time: new Date(r.dateTime || r.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      type: 'Receipt',
      voucher: r.id,
      party: r.client || 'Client',
      description: r.notes || `Receipt (${r.method || 'Bank'})`,
      amount: `+${fmt(Number(r.amount) || 0)}`,
      mode: r.bankAccount || r.method || 'Bank',
      status: { label: r.status || 'Cleared', tone: r.status === 'Draft' ? 'neutral' : 'success' },
    })),
    ...ledger.expenses.map((e) => ({
      id: `txn-${e.id}`,
      _sortAt: new Date(e.date || e.createdAt).getTime(),
      date: formatAtShort(e.date || e.createdAt),
      time: '12:00 PM',
      type: 'Expense',
      voucher: e.id,
      party: e.employee || e.category || 'Expense',
      description: e.description || e.category || 'Expense',
      amount: `-${fmt(Number(e.amount) || 0)}`,
      mode: e.mode || 'UPI',
      status: { label: e.status || 'Pending approval', tone: e.status === 'Approved' ? 'success' : 'warning' },
    })),
    ...ledger.vendorPayments.map((p) => ({
      id: `txn-${p.id}`,
      _sortAt: new Date(p.date || p.createdAt).getTime(),
      date: formatAtShort(p.date || p.createdAt),
      time: '04:00 PM',
      type: 'Payment',
      voucher: p.id,
      party: p.vendor || 'Vendor',
      description: p.purpose || p.source || 'Vendor payment',
      amount: `-${fmt(Number(p.amount) || 0)}`,
      mode: p.fromAccount || p.mode || 'Bank',
      status: { label: p.status || 'Pending approval', tone: p.status === 'Cleared' ? 'success' : 'warning' },
    })),
  ];

  const transactions = ledgerTxns
    .sort((a, b) => (b._sortAt || 0) - (a._sortAt || 0))
    .slice(0, 15)
    .map(({ _sortAt: _ignored, ...rest }) => rest);

  return {
    kpis: {
      collectionsMtd: fmt(collectionsMtd),
      collectionsChange: '+0%',
      receivables: fmt(totalOutstanding),
      receivablesOverdue: fmt(overdueOutstanding),
      overdue: fmt(overdueOutstanding),
      overdueShare: `${overdueShare}%`,
      expensesMtd: fmt(expensesMtd),
      expensesChange: '0%',
    },
    receivables: topReceivables,
    approvals,
    balances,
    totalBalance,
    transactions,
  };
}

crmAccountsRouter.get('/overview', async (req, res) => {
  try {
    const overview = await getAccountsOverview();
    successResponse(res, filterAccountsOverview(overview, req), 'Accounts overview retrieved');
  } catch {
    // Fallback to static data if DB fails
    const fallback = {
      kpis: {
        collectionsMtd: '₹12.8L',
        collectionsChange: '+12%',
        receivables: '₹6.8L',
        receivablesOverdue: '₹1.2L',
        overdue: '₹1.2L',
        overdueShare: '18%',
        expensesMtd: '₹8.6L',
        expensesChange: '-8%',
      },
      receivables: [
        { invoice: 'INV-0142', client: 'Aarogya Ayurveda', value: '₹2,40,000.00', received: '₹1,55,000.00', outstanding: '₹85,000.00', dueDate: '18 Oct 2026', status: { label: 'Part paid', tone: 'warning' } },
        { invoice: 'INV-0143', client: 'Serene Resort', value: '₹3,40,000.00', received: '₹1,80,000.00', outstanding: '₹1,60,000.00', dueDate: '17 Oct 2026', status: { label: 'Part paid', tone: 'warning' } },
        { invoice: 'INV-0138', client: 'Veda Clinic', value: '₹1,20,000.00', received: '₹75,000.00', outstanding: '₹45,000.00', dueDate: '13 Oct 2026', status: { label: 'Overdue', tone: 'danger' } },
      ],
      approvals: [
        { key: 'expenses', title: '3 expenses pending approval', lines: ['Total value: ₹58,200.00'], count: 3 },
        { key: 'vendor', title: '1 vendor payment awaiting approval', lines: ['Supplier: Wellness Suppliers', '₹42,000.00'], count: 1 },
      ],
      balances: [
        { key: 'cash', label: 'Cash (Petty Cash)', amount: '₹40,000.00' },
        { key: 'bank', label: 'Bank (HDFC - 9876)', amount: '₹9,00,000.00' },
      ],
      totalBalance: '₹9,40,000.00',
      transactions: [
        { id: 'txn-1', date: '14 Oct 2026', time: '11:30 AM', type: 'Receipt', voucher: 'RC-0094', party: 'Aarogya Ayurveda', description: 'Invoice payment (INV-0142)', amount: '+₹35,000.00', mode: 'Bank (HDFC - 9876)', status: { label: 'Cleared', tone: 'success' } },
        { id: 'txn-2', date: '14 Oct 2026', time: '02:00 PM', type: 'Expense', voucher: 'EXP-0041', party: 'Travel', description: 'Travel expense - Site visit', amount: '-₹8,200.00', mode: 'Company Card', status: { label: 'Pending approval', tone: 'warning' } },
        { id: 'txn-3', date: '12 Oct 2026', time: '04:15 PM', type: 'Payment', voucher: 'PV-0041', party: 'Ayur Packaging', description: 'Vendor payment (PO-0068)', amount: '-₹42,000.00', mode: 'Bank (HDFC - 9876)', status: { label: 'Cleared', tone: 'success' } },
      ],
    };
    successResponse(res, filterAccountsOverview(fallback, req), 'Accounts overview retrieved (fallback)');
  }
});

type AccountsOverviewShape = {
  receivables: Array<{ invoice: string; client: string; dueDate: string; status: { label: string } }>;
  transactions: Array<{ date: string; type: string; voucher: string; party: string; description: string; mode: string }>;
};

function filterAccountsOverview<T extends AccountsOverviewShape>(overview: T, req: Request): T {
  const q = readQuery(req, 'q', 'status', 'due', 'txq', 'type', 'period');

  const receivables = overview.receivables.filter((row) => {
    if (!textMatch(q, row.invoice, row.client)) return false;
    if (q.status === 'Outstanding' && !['Outstanding', 'Overdue'].includes(row.status.label)) return false;
    if (q.status && q.status !== 'Outstanding' && !optionMatch(row.status.label, q.status)) return false;
    if (q.due === 'Overdue') return isOverdue(row.dueDate) && row.status.label !== 'Paid';
    if (q.due && !/^all\b/i.test(q.due)) return inPeriod(row.dueDate, q.due);
    return true;
  });

  const transactions = overview.transactions.filter(
    (row) =>
      textMatchKey(q, 'txq', row.voucher, row.party, row.description, row.type, row.mode) &&
      optionMatch(row.type, q.type) &&
      inPeriod(row.date, q.period),
  );

  return { ...overview, receivables, transactions };
}

crmAccountsRouter.get('/lookups', async (_req, res) => {
  try {
    const [clientsFromModel, taxInvoiceBuyers, creditNoteBuyers, debitNoteBuyers, taxInvoices, invoices, ledger] = await Promise.all([
      ClientModel.find({ isDeleted: { $ne: true } }).select('name').lean(),
      TaxInvoiceModel.find({ isDeleted: { $ne: true } }).distinct('buyer.name').lean(),
      CreditNoteModel.find({ isDeleted: { $ne: true } }).distinct('buyer.name').lean(),
      DebitNoteModel.find({ isDeleted: { $ne: true } }).distinct('buyer.name').lean(),
      TaxInvoiceModel.find({ isDeleted: { $ne: true }, status: { $nin: ['Draft', 'Cancelled'] } }).lean(),
      InvoiceModel.find({ status: { $nin: ['draft', 'cancelled'] } }).lean() as any,
      getStoredAccountsLedger(),
    ]);

    const clientNames = new Set<string>();
    for (const c of clientsFromModel) if (c.name?.trim()) clientNames.add(c.name.trim());
    for (const n of taxInvoiceBuyers) if (n?.trim()) clientNames.add(n.trim());
    for (const n of creditNoteBuyers) if (n?.trim()) clientNames.add(n.trim());
    for (const n of debitNoteBuyers) if (n?.trim()) clientNames.add(n.trim());
    for (const invoice of invoices) if (invoice.billingAddress?.name?.trim()) clientNames.add(invoice.billingAddress.name.trim());

    const openInvoices: Array<{ id: string; client: string; total: number; paidBefore: number }> = [];
    for (const invoice of taxInvoices) {
      const id = String(invoice.invoiceNo || invoice.code || '').trim();
      const total = Number(invoice.grandTotal) || 0;
      const references = [String(invoice.invoiceNo || ''), String(invoice.code || '')];
      const historyPaid = ledger.receipts.filter((receipt) => receipt.status !== 'Draft').reduce((sum, receipt) =>
        sum + (receipt.allocations || []).reduce((amount: number, allocation: any) =>
          references.includes(String(allocation?.invoiceId || '').trim()) ? amount + (Number(allocation.allocate) || 0) : amount, 0), 0);
      const recordedPaid = Number(invoice.paymentReceived) || 0;
      const paidBefore = Math.min(total, invoice.status === 'Paid' && recordedPaid === 0 ? total : Math.max(recordedPaid, historyPaid));
      if (id && total > paidBefore) openInvoices.push({ id, client: invoice.buyer?.name || invoice.buyer?.company || 'Unknown', total, paidBefore });
    }
    for (const invoice of invoices) {
      const id = String(invoice.invoiceNumber || '').trim();
      const client = String(invoice.billingAddress?.name || '').trim();
      const total = Number(invoice.totalAmount) || 0;
      const paidBefore = Math.min(total, Number(invoice.paymentReceived) || 0);
      if (id && total > paidBefore) openInvoices.push({ id, client: client || 'Unknown', total, paidBefore });
    }

    const clients = Array.from(clientNames).sort((a, b) => a.localeCompare(b));

    const lookups = {
      clients,
      openInvoices,
      bankAccounts: ['HDFC (ending 9876)', 'ICICI (ending 4410)', 'Cash (Petty Cash)'],
      vendors: ['WellnessComponents', 'Raj Traders', 'Urban MEP Solutions'],
    };
    successResponse(res, lookups, 'Accounts lookups retrieved');
  } catch {
    const lookups = {
      clients: ['Aarogya Ayurveda', 'Serene Resort', 'Veda Clinic', 'Healing Centre'],
      openInvoices: [
        { id: 'INV-0144', client: 'Aarogya Ayurveda', total: 224200, paidBefore: 0 },
        { id: 'INV-0142', client: 'Aarogya Ayurveda', total: 240000, paidBefore: 155000 },
        { id: 'INV-0143', client: 'Serene Resort', total: 340000, paidBefore: 100000 },
        { id: 'INV-0138', client: 'Veda Clinic', total: 160000, paidBefore: 160000 },
      ],
      bankAccounts: ['HDFC (ending 9876)', 'ICICI (ending 4410)', 'Cash (Petty Cash)'],
      vendors: ['WellnessComponents', 'Raj Traders', 'Urban MEP Solutions'],
    };
    successResponse(res, lookups, 'Accounts lookups retrieved (fallback)');
  }
});

crmAccountsRouter.get('/invoices/new', async (req, res) => {
  const salesOrderId = (req.query.salesOrder || req.query.orderId) as string;
  let clientName = 'Aarogya Ayurveda';
  let contactName = 'Dr. Neha';
  let cityName = 'Jaipur';
  let sourceRef = 'SO0090 / QT0130Rev2';
  let lines = [
    { id: 'i1', name: 'Steam Chamber', spec: 'Standard model', hsn: '8419', qty: 2, unit: 'Nos.', rate: 65000, discount: 0, gst: 18 },
    { id: 'i2', name: 'Therapy Table', spec: 'Standard model', hsn: '9403', qty: 1, unit: 'Nos.', rate: 45000, discount: 0, gst: 18 },
  ];

  let discountAmount = 5000;
  let advanceAmount = 50000;
  let ownerName = 'Simran Kaur';

  if (salesOrderId) {
    try {
      const { SalesOrderModel } = await import('../../../models/sales-order.model');
      let order: any = await SalesOrderModel.findOne({ id: salesOrderId, isDeleted: { $ne: true } }).lean();
      if (!order && salesOrderId.match(/^[0-9a-fA-F]{24}$/)) {
        order = await SalesOrderModel.findById(salesOrderId).lean();
      }
      if (order) {
        clientName = order.client || clientName;
        ownerName = order.owner || ownerName;
        sourceRef = `${order.id}${order.quotationId ? ` / ${order.quotationId}` : ''}`;
        contactName = order.clientContact || '';
        cityName = order.deliverySite || order.address || '';
        discountAmount = Number(order.discount ?? 0);

        if (order.lines && order.lines.length > 0) {
          lines = order.lines.map((l: any, idx: number) => ({
            id: l.id || `i${idx + 1}`,
            name: l.name,
            spec: l.spec || 'Standard model',
            hsn: l.hsn || '8419',
            qty: l.qty || 1,
            unit: l.unit || 'Nos.',
            rate: l.rate || 0,
            discount: l.discount || 0,
            gst: l.gst || 18,
          }));
        }

        const escapedClient = clientName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const clientDoc = await ClientModel.findOne({
          name: new RegExp(`^${escapedClient}$`, 'i'),
          isDeleted: { $ne: true },
        })
          .select('contact city')
          .lean()
          .catch(() => null);
        if (clientDoc) {
          if (!contactName) contactName = clientDoc.contact || '';
          if (!cityName) cityName = clientDoc.city || '';
        }

        const rawSub = lines.reduce((sum, l) => sum + (Number(l.qty) || 0) * (Number(l.rate) || 0) - (Number(l.discount) || 0), 0);
        const taxable = Math.max(0, rawSub - discountAmount);
        const gstTotal = lines.reduce((sum, l) => {
          const lineBase = (Number(l.qty) || 0) * (Number(l.rate) || 0) - (Number(l.discount) || 0);
          return sum + (lineBase * (Number(l.gst) || 18)) / 100;
        }, 0);
        const estTotal = Math.round(taxable + gstTotal);
        advanceAmount =
          typeof order.advance === 'number'
            ? order.advance
            : Math.round((estTotal * Number(order.advancePercent ?? 0)) / 100);
      }
    } catch {
      // fallback
    }
  }

  const invoice = {
    id: `INV-2026-${String(Math.floor(Math.random() * 900 + 100))}`,
    date: new Date().toISOString().slice(0, 10),
    status: 'Draft',
    source: sourceRef,
    owner: ownerName,
    client: clientName,
    contact: contactName,
    city: cityName,
    placeOfSupply: 'Rajasthan',
    seller: { name: 'Design House India Pvt Ltd / ENSIS', gstin: '07AAAAA0000A1Z5', address: 'Delhi NCR' },
    lines,
    discount: discountAmount,
    advanceReceived: advanceAmount,
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    paymentInstructions: 'Bank transfer to HDFC A/c 50200012345678',
    note: '',
  };
  successResponse(res, invoice, 'Invoice draft created');
});

crmAccountsRouter.post('/invoices', async (req, res) => {
  try {
    const body = req.body || {};
    const intent = String(body.intent || 'issue').toLowerCase();
    const payload = body.payload && typeof body.payload === 'object' ? body.payload : body;
    const idempotencyKey = readIdempotencyKey(req);
    const outcome = await runIdempotent('invoice', idempotencyKey, payload, async () => {
      const id = await persistWorkflowInvoice(intent, payload);
      return { id };
    });
    if (!outcome.ok) {
      return res.status(outcome.status).json({ success: false, message: outcome.message });
    }
    return successResponse(res, outcome.data, outcome.replay ? 'Invoice already recorded (idempotent replay)' : 'Invoice saved', outcome.replay ? 200 : 201);
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to save invoice' });
  }
});

crmAccountsRouter.post('/receipts', async (req, res) => {
  try {
    const body = req.body || {};
    const intent = String(body.intent || 'submit').toLowerCase();
    const payload = body.payload && typeof body.payload === 'object' ? body.payload : body;
    const idempotencyKey = readIdempotencyKey(req);
    const outcome = await runIdempotent('receipt', idempotencyKey, payload, async () => {
      const saved = await recordCustomerReceipt(intent, payload);
      return saved;
    });
    if (!outcome.ok) {
      return res.status(outcome.status).json({ success: false, message: outcome.message });
    }
    return successResponse(res, outcome.data, outcome.replay ? 'Customer receipt already recorded (idempotent replay)' : 'Customer receipt recorded', outcome.replay ? 200 : 201);
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to record receipt' });
  }
});

crmAccountsRouter.post('/vendor-payments', async (req, res) => {
  try {
    const body = req.body || {};
    const intent = String(body.intent || 'submit').toLowerCase();
    const payload = body.payload && typeof body.payload === 'object' ? body.payload : body;
    const idempotencyKey = readIdempotencyKey(req);
    const outcome = await runIdempotent('vendorPayment', idempotencyKey, payload, async () => {
      const saved = await recordVendorPayment(intent, payload);
      return saved;
    });
    if (!outcome.ok) {
      return res.status(outcome.status).json({ success: false, message: outcome.message });
    }
    return successResponse(res, outcome.data, outcome.replay ? 'Vendor payment already recorded (idempotent replay)' : 'Vendor payment recorded', outcome.replay ? 200 : 201);
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to record vendor payment' });
  }
});

crmAccountsRouter.post('/expenses', async (req, res) => {
  try {
    const body = req.body || {};
    const intent = String(body.intent || 'submit').toLowerCase();
    const payload = body.payload && typeof body.payload === 'object' ? body.payload : body;
    const idempotencyKey = readIdempotencyKey(req);
    const outcome = await runIdempotent('expense', idempotencyKey, payload, async () => {
      const saved = await recordExpense(intent, payload);
      return saved;
    });
    if (!outcome.ok) {
      return res.status(outcome.status).json({ success: false, message: outcome.message });
    }
    return successResponse(res, outcome.data, outcome.replay ? 'Expense already recorded (idempotent replay)' : 'Expense recorded', outcome.replay ? 200 : 201);
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to record expense' });
  }
});

crmAccountsRouter.get('/receipts/new', (_req, res) => {
  const receipt = {
    id: `RC-2026-${String(Math.floor(Math.random() * 900 + 100))}`,
    dateTime: new Date().toISOString().slice(0, 16),
    client: 'Aarogya Ayurveda',
    amount: 112100,
    method: 'NEFT',
    bankAccount: 'HDFC (ending 9876)',
    reference: 'EXAMPLE-NEFT-001',
    allocations: [{ invoiceId: 'INV-0144', allocate: 112100 }],
    notes: '50% order advance SO0090.',
    proof: [],
  };
  successResponse(res, receipt, 'Receipt draft created');
});

crmAccountsRouter.get('/vendor-payments/new', (_req, res) => {
  const payment = {
    id: `PAY-2026-${String(Math.floor(Math.random() * 900 + 100))}`,
    date: new Date().toISOString().slice(0, 10),
    vendor: 'WellnessComponents',
    source: 'PO0070 / BILL0104',
    billAmount: 47200,
    paidBefore: 0,
    amount: 23600,
    mode: 'Bank Transfer',
    fromAccount: 'HDFC (ending 9876)',
    verifiedBeneficiary: true,
    purpose: '50% PO advance',
    reference: '',
    attachment: [],
    approvalRoute: 'Accounts Manager',
    threshold: 25000,
  };
  successResponse(res, payment, 'Vendor payment draft created');
});

crmAccountsRouter.get('/expenses/new', (_req, res) => {
  const expense = {
    id: `EXP-2026-${String(Math.floor(Math.random() * 900 + 100))}`,
    date: new Date().toISOString().slice(0, 10),
    type: 'Employee Reimbursement',
    category: 'Travel & Site Visit',
    description: 'Jaipur site visit',
    employee: 'Sandeep Kumar',
    department: 'Projects',
    branch: 'Ghaziabad',
    project: 'PJ0018',
    amount: 8200,
    currency: 'INR',
    taxIncluded: 'Yes',
    inputTaxCredit: 'Not claimed',
    paidBy: 'Employee',
    mode: 'UPI',
    receipt: [],
  };
  successResponse(res, expense, 'Expense draft created');
});

crmAccountsRouter.get('/receipts/:id', async (req, res) => {
  const record = await findStoredRecord('accounts.receipts', req.params.id);
  if (!record) return res.status(404).json({ success: false, message: `Receipt ${req.params.id} not found` });
  return successResponse(res, record, 'Receipt retrieved');
});

crmAccountsRouter.get('/expenses/:id', async (req, res) => {
  const record = await findStoredRecord('accounts.expenses', req.params.id);
  if (!record) return res.status(404).json({ success: false, message: `Expense ${req.params.id} not found` });
  return successResponse(res, record, 'Expense retrieved');
});

crmAccountsRouter.get('/vendor-payments/:id', async (req, res) => {
  const record = await findStoredRecord('accounts.vendorPayments', req.params.id);
  if (!record) return res.status(404).json({ success: false, message: `Vendor payment ${req.params.id} not found` });
  return successResponse(res, record, 'Vendor payment retrieved');
});

function formatAt(date: Date | string): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return String(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-GB', { month: 'short' });
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} ${hours}:${minutes} ${d.getHours() >= 12 ? 'PM' : 'AM'}`;
}

function formatAtShort(date: Date | string): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return String(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-GB', { month: 'short' });
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

function matchesClient(recordClient: string | null | undefined, target: string): boolean {
  if (!recordClient) return false;
  return normalizeName(recordClient) === normalizeName(target);
}

async function buildStatement(req: Request) {
  const q = readQuery(req, 'client', 'from', 'to');
  const from = q.from || '2026-10-01';
  const to = q.to || new Date().toISOString().slice(0, 10);

  const firstClientDoc = await ClientModel.findOne({ isDeleted: { $ne: true } }).select('name').lean();
  const defaultClient = firstClientDoc?.name || 'Aarogya Ayurveda';
  const client = q.client || defaultClient;

  const [taxInvoices, invoices, creditNotes, debitNotes, ledger] = await Promise.all([
    TaxInvoiceModel.find({ isDeleted: { $ne: true } }).lean(),
    InvoiceModel.find({}).lean() as any,
    CreditNoteModel.find({ isDeleted: { $ne: true } }).lean(),
    DebitNoteModel.find({ isDeleted: { $ne: true } }).lean(),
    getStoredAccountsLedger(),
  ]);

  type RawEntry = { at: Date; type: string; ref: string; description: string; debit: number; credit: number };
  const allEntries: RawEntry[] = [];

  for (const ti of taxInvoices) {
    const buyerName = ti.buyer?.name || ti.buyer?.company || '';
    if (matchesClient(buyerName, client)) {
      allEntries.push({
        at: new Date(ti.invoiceDate || ti.createdAt),
        type: 'Invoice',
        ref: ti.invoiceNo || ti.code,
        description: 'Tax Invoice',
        debit: ti.grandTotal || 0,
        credit: 0,
      });
    }
  }

  for (const inv of invoices) {
    const billName = inv.billingAddress?.name || '';
    if (matchesClient(billName, client)) {
      if (inv.totalAmount > 0) {
        allEntries.push({
          at: new Date(inv.createdAt),
          type: 'Invoice',
          ref: inv.invoiceNumber,
          description: 'Invoice',
          debit: inv.totalAmount,
          credit: 0,
        });
      }
      if (inv.paymentReceived && inv.paymentReceived > 0) {
        allEntries.push({
          at: new Date(inv.paymentDate || inv.updatedAt),
          type: 'Receipt',
          ref: inv.invoiceNumber,
          description: 'Payment Received',
          debit: 0,
          credit: inv.paymentReceived,
        });
      }
    }
  }

  for (const cn of creditNotes) {
    const buyerName = cn.buyer?.name || cn.buyer?.address || '';
    if (matchesClient(buyerName, client)) {
      allEntries.push({
        at: new Date(cn.creditNoteDate || cn.createdAt),
        type: 'Credit note',
        ref: cn.creditNoteNo || cn.code,
        description: 'Credit Note',
        debit: 0,
        credit: cn.grandTotal || 0,
      });
    }
  }

  for (const dn of debitNotes) {
    const buyerName = dn.buyer?.name || dn.buyer?.address || '';
    if (matchesClient(buyerName, client)) {
      allEntries.push({
        at: new Date(dn.debitNoteDate || dn.createdAt),
        type: 'Debit note',
        ref: dn.debitNoteNo || dn.code,
        description: 'Debit Note',
        debit: dn.grandTotal || 0,
        credit: 0,
      });
    }
  }

  for (const rc of ledger.receipts) {
    if (rc.status !== 'Draft' && matchesClient(rc.client, client) && Number(rc.amount) > 0) {
      allEntries.push({
        at: new Date(rc.dateTime || rc.createdAt),
        type: 'Receipt',
        ref: rc.id,
        description: rc.notes || `Receipt (${rc.method || 'Bank'})`,
        debit: 0,
        credit: Number(rc.amount) || 0,
      });
    }
  }

  allEntries.sort((a, b) => a.at.getTime() - b.at.getTime());

  const fromDate = new Date(from);
  const toDate = new Date(to);
  toDate.setHours(23, 59, 59, 999);

  let openingBalance = 0;
  for (const e of allEntries) {
    if (e.at < fromDate) {
      openingBalance += e.debit - e.credit;
    }
  }

  const entries = allEntries
    .filter((e) => e.at >= fromDate && e.at <= toDate)
    .map((e) => ({
      at: e.type === 'Invoice' || e.type === 'Debit note' || e.type === 'Credit note' ? formatAtShort(e.at) : formatAt(e.at),
      type: e.type,
      ref: e.ref,
      description: e.description,
      debit: e.debit,
      credit: e.credit,
    }));

  const current = entries.reduce((sum, e) => sum + e.debit - e.credit, 0);

  return {
    client,
    from,
    to,
    openingBalance,
    entries,
    dueBreakdown: { historical: openingBalance, current },
  };
}

crmAccountsRouter.get('/statements', async (req, res) => {
  try {
    const statement = await buildStatement(req);
    successResponse(res, statement, 'Client statement retrieved');
  } catch {
    const q = readQuery(req, 'client', 'from', 'to');
    const client = q.client || 'Aarogya Ayurveda';
    const from = q.from || '2026-10-01';
    const to = q.to || new Date().toISOString().slice(0, 10);
    const fallback = {
      client,
      from,
      to,
      openingBalance: 0,
      entries: [
        { at: '14 Oct 2026', type: 'Invoice', ref: 'INV-0142', description: 'Equipment Supply', debit: 240000, credit: 0 },
        { at: '14 Oct 2026 10:05 AM', type: 'Receipt', ref: 'RC-0093', description: 'Advance Received', debit: 0, credit: 120000 },
        { at: '17 Nov 2026 11:00 AM', type: 'Invoice', ref: 'INV-0144', description: 'Therapy Tables', debit: 224200, credit: 0 },
        { at: '17 Nov 2026 12:00 PM', type: 'Receipt', ref: 'RC-0095', description: 'Part Payment', debit: 0, credit: 112100 },
      ],
      dueBreakdown: { historical: 0, current: 112100 },
    };
    successResponse(res, fallback, 'Client statement retrieved (fallback)');
  }
});

crmAccountsRouter.get('/statement', async (req, res) => {
  try {
    const statement = await buildStatement(req);
    successResponse(res, statement, 'Client statement retrieved');
  } catch {
    const q = readQuery(req, 'client', 'from', 'to');
    const client = q.client || 'Aarogya Ayurveda';
    const from = q.from || '2026-10-01';
    const to = q.to || new Date().toISOString().slice(0, 10);
    const fallback = {
      client,
      from,
      to,
      openingBalance: 0,
      entries: [
        { at: '14 Oct 2026', type: 'Invoice', ref: 'INV-0142', description: 'Equipment Supply', debit: 240000, credit: 0 },
        { at: '14 Oct 2026 10:05 AM', type: 'Receipt', ref: 'RC-0093', description: 'Advance Received', debit: 0, credit: 120000 },
        { at: '17 Nov 2026 11:00 AM', type: 'Invoice', ref: 'INV-0144', description: 'Therapy Tables', debit: 224200, credit: 0 },
        { at: '17 Nov 2026 12:00 PM', type: 'Receipt', ref: 'RC-0095', description: 'Part Payment', debit: 0, credit: 112100 },
      ],
      dueBreakdown: { historical: 0, current: 112100 },
    };
    successResponse(res, fallback, 'Client statement retrieved (fallback)');
  }
});
