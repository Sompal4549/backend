import { CrmRecord } from '../../../models/crm-record.model';
import { ClientModel } from '../../../models/client.model';
import { InvoiceModel } from '../../../models/invoice.model';
import { SalesOrderModel } from '../../../models/sales-order.model';
import { TaxInvoiceModel } from '../../../models/tax-invoice.model';
import { validateOptionalTaxIds } from '../../../utils/gst-validator';

const COMPANY_STATE = 'uttar pradesh';

export type WorkflowLedgerRecord = Record<string, any>;

async function readListRecord(key: string): Promise<WorkflowLedgerRecord[]> {
  const doc = await CrmRecord.findOne({ key }).lean<any>();
  return doc && Array.isArray(doc.data) ? [...doc.data] : [];
}

async function upsertListRecord(key: string, item: WorkflowLedgerRecord, idField = 'id'): Promise<void> {
  const existing = await readListRecord(key);
  const idx = existing.findIndex((r) => String(r[idField]) === String(item[idField]));
  if (idx >= 0) {
    existing[idx] = { ...existing[idx], ...item, updatedAt: new Date().toISOString() };
  } else {
    existing.unshift({ ...item, createdAt: item.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() });
  }
  await CrmRecord.findOneAndUpdate({ key }, { key, data: existing }, { upsert: true, new: true });
}

/** Upserts a CRM workflow invoice into `TaxInvoiceModel` and links it to `SalesOrderModel`. */
export async function persistWorkflowInvoice(intent: string, invoicePayload: Record<string, any>): Promise<string> {
  const gstinError = validateOptionalTaxIds([{ label: 'Seller GSTIN', value: invoicePayload.seller?.gstin }]);
  if (gstinError) {
    throw new Error(gstinError);
  }

  const invoiceNo = String(invoicePayload.id || `INV-${Date.now()}`).trim();
  const clientName = String(invoicePayload.client || '').trim();
  const rawLines = Array.isArray(invoicePayload.lines) ? invoicePayload.lines : [];

  const items = rawLines.map((line: any, idx: number) => {
    const qty = Number(line.qty) || 0;
    const rate = Number(line.rate) || 0;
    const disc = Number(line.discount) || 0;
    const amount = Math.max(0, qty * rate - disc);
    return {
      sNo: idx + 1,
      description: String(line.name || `Item ${idx + 1}`),
      subDescription: String(line.spec || ''),
      hsn: String(line.hsn || '8419'),
      sac: String(line.hsn || ''),
      qty,
      unit: String(line.unit || 'Nos'),
      rate,
      discount: disc,
      amount,
    };
  });

  const subTotal = items.reduce((sum, item) => sum + item.amount, 0);
  const discountTotal = Math.max(0, Number(invoicePayload.discount) || 0);
  const taxableAmount = Math.max(0, subTotal - discountTotal);
  const placeOfSupply = String(invoicePayload.placeOfSupply || 'Delhi');
  const isInterstate = placeOfSupply.trim().toLowerCase() !== COMPANY_STATE;
  const gstRate = Number(rawLines[0]?.gst ?? 18);
  const taxTotal = Math.round((taxableAmount * gstRate) / 100);
  const cgstAmount = isInterstate ? 0 : Math.round(taxTotal / 2);
  const sgstAmount = isInterstate ? 0 : taxTotal - cgstAmount;
  const igstAmount = isInterstate ? taxTotal : 0;
  const grandTotal = taxableAmount + taxTotal;
  const advanceReceived = Math.max(0, Number(invoicePayload.advanceReceived) || 0);

  let status: 'Draft' | 'Issued' | 'Paid' | 'Partially Paid' = 'Issued';
  if (intent === 'draft') {
    status = 'Draft';
  } else if (advanceReceived >= grandTotal && grandTotal > 0) {
    status = 'Paid';
  } else if (advanceReceived > 0) {
    status = 'Partially Paid';
  }

  let clientObjectId = null;
  if (clientName) {
    const escaped = clientName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const clientDoc = await ClientModel.findOne({
      name: new RegExp(`^${escaped}$`, 'i'),
      isDeleted: { $ne: true },
    })
      .select('_id')
      .lean()
      .catch(() => null);
    clientObjectId = clientDoc?._id ?? null;
  }

  await TaxInvoiceModel.findOneAndUpdate(
    { $or: [{ code: invoiceNo }, { invoiceNo }] },
    {
      $set: {
        code: invoiceNo,
        invoiceNo,
        invoiceDate: String(invoicePayload.date || new Date().toISOString().slice(0, 10)),
        poNo: String(invoicePayload.source || ''),
        placeOfSupply,
        stateOfSupply: placeOfSupply,
        isInterstate,
        seller: {
          name: String(invoicePayload.seller?.name || 'Design House India Pvt Ltd / ENSIS'),
          address: String(invoicePayload.seller?.address || ''),
          mobile: '',
          gstin: String(invoicePayload.seller?.gstin || ''),
        },
        buyer: {
          name: clientName,
          company: clientName,
          address: String(invoicePayload.city || ''),
          contactPerson: String(invoicePayload.contact || ''),
          email: '',
          mobile: '',
          gstin: '',
          stateCode: '',
        },
        client: clientObjectId,
        items,
        subTotal,
        discountTotal,
        taxableAmount,
        cgstRate: isInterstate ? 0 : gstRate / 2,
        cgstAmount,
        sgstRate: isInterstate ? 0 : gstRate / 2,
        sgstAmount,
        igstRate: isInterstate ? gstRate : 0,
        igstAmount,
        grandTotal,
        termsAndConditions: String(invoicePayload.paymentInstructions || ''),
        status,
        createdBy: String(invoicePayload.owner || 'Admin'),
      },
    },
    { upsert: true, new: true },
  );

  const sourceMatch = String(invoicePayload.source || '').match(/SO-\d{4}-\d+/i);
  if (sourceMatch) {
    const orderId = sourceMatch[0].toUpperCase();
    const orderDoc = await SalesOrderModel.findOne({ id: orderId, isDeleted: { $ne: true } });
    if (orderDoc) {
      const note = `${status} • ₹${Math.round(grandTotal).toLocaleString('en-IN')}`;
      const existingIdx = orderDoc.linkedDocuments.findIndex((d) => d.id === invoiceNo);
      if (existingIdx >= 0) {
        orderDoc.linkedDocuments[existingIdx] = { label: 'Invoice', id: invoiceNo, note };
      } else {
        orderDoc.linkedDocuments.push({ label: 'Invoice', id: invoiceNo, note });
      }
      const actionLabel = status === 'Draft' ? `Invoice ${invoiceNo} saved as draft` : `Invoice ${invoiceNo} issued`;
      if (!orderDoc.timeline.some((t) => t.text === actionLabel)) {
        orderDoc.timeline.push({
          at: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          text: actionLabel,
          state: 'done',
        });
      }
      await orderDoc.save();
    }
  }

  return invoiceNo;
}

/** Saves a customer receipt and applies invoice allocations when submitted. */
export async function recordCustomerReceipt(intent: string, payload: Record<string, any>) {
  const id = String(payload.id || `RC-${Date.now().toString().slice(-6)}`);
  const amount = Math.max(0, Number(payload.amount) || 0);
  const client = String(payload.client || '').trim();
  const status = intent === 'draft' ? 'Draft' : 'Cleared';

  const record = {
    id,
    dateTime: String(payload.dateTime || new Date().toISOString().slice(0, 16)),
    client,
    amount,
    method: String(payload.method || 'NEFT'),
    bankAccount: String(payload.bankAccount || 'HDFC (ending 9876)'),
    reference: String(payload.reference || ''),
    allocations: Array.isArray(payload.allocations) ? payload.allocations : [],
    notes: String(payload.notes || ''),
    status,
  };

  await upsertListRecord('accounts.receipts', record);

  if (intent !== 'draft' && Array.isArray(payload.allocations)) {
    for (const alloc of payload.allocations) {
      const invRef = String(alloc?.invoiceId || '').trim();
      const allocAmt = Math.max(0, Number(alloc?.allocate) || 0);
      if (!invRef || allocAmt <= 0) continue;

      const inv = await InvoiceModel.findOne({ invoiceNumber: invRef });
      if (inv) {
        const nextReceived = (inv.paymentReceived || 0) + allocAmt;
        inv.paymentReceived = nextReceived;
        inv.paymentDate = new Date();
        inv.status = nextReceived >= (inv.totalAmount || 0) ? 'paid' : 'partial';
        await inv.save();
        continue;
      }

      const taxInv = await TaxInvoiceModel.findOne({ $or: [{ code: invRef }, { invoiceNo: invRef }] });
      if (taxInv) {
        taxInv.status = allocAmt >= (taxInv.grandTotal || 0) ? 'Paid' : 'Partially Paid';
        await taxInv.save();
      }
    }
  }

  return record;
}

/** Saves a vendor payment record (draft or submitted for approval). */
export async function recordVendorPayment(intent: string, payload: Record<string, any>) {
  const id = String(payload.id || `PAY-${Date.now().toString().slice(-6)}`);
  const status = intent === 'draft' ? 'Draft' : 'Pending approval';

  const record = {
    id,
    date: String(payload.date || new Date().toISOString().slice(0, 10)),
    vendor: String(payload.vendor || '').trim(),
    source: String(payload.source || ''),
    billAmount: Number(payload.billAmount) || 0,
    paidBefore: Number(payload.paidBefore) || 0,
    amount: Math.max(0, Number(payload.amount) || 0),
    mode: String(payload.mode || 'Bank Transfer'),
    fromAccount: String(payload.fromAccount || 'HDFC (ending 9876)'),
    verifiedBeneficiary: Boolean(payload.verifiedBeneficiary),
    purpose: String(payload.purpose || ''),
    reference: String(payload.reference || ''),
    approvalRoute: String(payload.approvalRoute || 'Accounts Manager'),
    threshold: Number(payload.threshold) || 25000,
    status,
  };

  await upsertListRecord('accounts.vendorPayments', record);
  return record;
}

/** Saves an expense / employee reimbursement record. */
export async function recordExpense(intent: string, payload: Record<string, any>) {
  const id = String(payload.id || `EXP-${Date.now().toString().slice(-6)}`);
  const status = intent === 'draft' ? 'Draft' : 'Pending approval';

  const record = {
    id,
    date: String(payload.date || new Date().toISOString().slice(0, 10)),
    type: String(payload.type || 'Employee Reimbursement'),
    category: String(payload.category || ''),
    description: String(payload.description || ''),
    employee: String(payload.employee || ''),
    department: String(payload.department || ''),
    branch: String(payload.branch || ''),
    project: String(payload.project || ''),
    amount: Math.max(0, Number(payload.amount) || 0),
    currency: String(payload.currency || 'INR'),
    taxIncluded: String(payload.taxIncluded || 'Yes'),
    inputTaxCredit: String(payload.inputTaxCredit || 'Not claimed'),
    paidBy: String(payload.paidBy || 'Employee'),
    mode: String(payload.mode || 'UPI'),
    status,
  };

  await upsertListRecord('accounts.expenses', record);
  return record;
}

export async function getStoredAccountsLedger() {
  const [receipts, vendorPayments, expenses] = await Promise.all([
    readListRecord('accounts.receipts'),
    readListRecord('accounts.vendorPayments'),
    readListRecord('accounts.expenses'),
  ]);
  return { receipts, vendorPayments, expenses };
}

/** Finds one stored workflow record (receipt / expense / vendor payment) by id. */
export async function findStoredRecord(
  key: 'accounts.receipts' | 'accounts.expenses' | 'accounts.vendorPayments',
  id: string,
): Promise<WorkflowLedgerRecord | null> {
  const items = await readListRecord(key);
  return items.find((r) => String(r.id) === String(id)) || null;
}
