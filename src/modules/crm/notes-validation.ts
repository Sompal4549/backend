import { TaxInvoiceModel } from '../../models/tax-invoice.model';
import { InvoiceModel } from '../../models/invoice.model';
import type { Model } from 'mongoose';

/** Tolerance for GST/rounding mismatches (paise level). */
export const CREDIT_EPS = 0.01;

interface NoteDoc {
  _id: any;
  grandTotal?: number;
  totalAmount?: number;
}

/**
 * Resolves the parent invoice total for an againstInvoiceNo reference.
 * Looks up TaxInvoiceModel (by invoiceNo/code) then InvoiceModel (by invoiceNumber).
 * Throws if no parent is found.
 */
export async function findParentInvoiceTotal(againstInvoiceNo: string): Promise<number> {
  if (!againstInvoiceNo || !againstInvoiceNo.trim()) {
    throw new Error('againstInvoiceNo is required when validating a credit/debit note.');
  }
  const taxInv = await TaxInvoiceModel.findOne({
    $or: [{ invoiceNo: againstInvoiceNo }, { code: againstInvoiceNo }],
    isDeleted: { $ne: true },
  }).lean() as any;
  if (taxInv) {
    return Number(taxInv.grandTotal || 0);
  }
  const inv = await InvoiceModel.findOne({
    invoiceNumber: againstInvoiceNo,
    isDeleted: { $ne: true },
  }).lean() as any;
  if (inv) {
    return Number(inv.totalAmount || 0);
  }
  throw new Error(`Against invoice not found: ${againstInvoiceNo}`);
}

/**
 * Validates that the cumulative (non-cancelled, non-deleted) notes for the
 * parent invoice, plus the incoming amount, do not exceed the parent total
 * (with epsilon tolerance for GST rounding).
 * Gracefully skips if the parent invoice is not found.
 */
export async function validateNoteCumulativeCap(opts: {
  model: Model<any> | any;
  againstInvoiceNo: string;
  newAmount: number;
  excludeId?: unknown;
}): Promise<void> {
  const { model, againstInvoiceNo, newAmount, excludeId } = opts;

  if (!againstInvoiceNo || !againstInvoiceNo.trim()) return;

  let parentTotal = 0;
  try {
    parentTotal = await findParentInvoiceTotal(againstInvoiceNo);
  } catch {
    // Parent invoice not found – skip cap enforcement.
    return;
  }

  const filter: Record<string, any> = {
    againstInvoiceNo,
    isDeleted: { $ne: true },
    status: { $ne: 'Cancelled' },
  };
  if (excludeId !== undefined) {
    filter._id = { $ne: excludeId };
  }

  const docs = (await model.find(filter).lean()) as NoteDoc[];
  const sum = docs.reduce((acc: number, d: NoteDoc) => acc + (Number(d.grandTotal ?? d.totalAmount) || 0), 0);

  if (sum + newAmount > parentTotal + CREDIT_EPS) {
    throw new Error(
      `Cumulative adjustment (₹${(sum + newAmount).toFixed(2)}) exceeds parent invoice total (₹${parentTotal.toFixed(2)}).`,
    );
  }
}