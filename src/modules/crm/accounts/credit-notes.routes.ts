import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { CreditNoteModel } from '../../../models/credit-note.model';
import { successResponse, errorResponse } from '../../../utils/api-response';
import { validateBillingPartyTaxIds } from '../../../utils/gst-validator';
import { validateNoteCumulativeCap } from '../notes-validation';
import TaxInvoiceModel from '../../../models/tax-invoice.model';

export const crmCreditNotesRouter = Router();

function normalizeCreditNotePayload(body: Record<string, any>) {
  const details = body.creditNoteDetails || {};
  const creditNoteNo = String(details.creditNoteNo || body.creditNoteNo || '').trim();
  const items = Array.isArray(body.items) ? body.items : [];
  const totalTaxableValue =
    body.totalTaxableValue !== undefined
      ? Number(body.totalTaxableValue) || 0
      : items.reduce((sum: number, item: any) => sum + (Number(item.amount) || 0), 0);
  const grandTotalGst =
    body.grandTotalGst !== undefined
      ? Number(body.grandTotalGst) || 0
      : Math.round((totalTaxableValue * 18) / 100);
  const tdsImpact = Number(body.tdsImpact || 0);
  const grandTotal =
    body.grandTotal !== undefined ? Number(body.grandTotal) || 0 : totalTaxableValue + grandTotalGst;
  const netAdjustmentAmount =
    body.netAdjustmentAmount !== undefined ? Number(body.netAdjustmentAmount) : grandTotal - tdsImpact;

  return {
    ...body,
    againstInvoiceId: body.againstInvoiceId || null,
    creditNoteNo: creditNoteNo || undefined,
    creditNoteDate: details.creditNoteDate || body.creditNoteDate || '',
    againstInvoiceNo: details.againstInvoiceNo || body.againstInvoiceNo || '',
    againstInvoiceDate: details.againstInvoiceDate || body.againstInvoiceDate || '',
    adjustmentType: details.adjustmentType || body.adjustmentType || 'Against Invoice',
    originalInvoiceNo: details.originalInvoiceNo || body.originalInvoiceNo || '',
    originalInvoiceDate: details.originalInvoiceDate || body.originalInvoiceDate || '',
    placeOfSupply: details.placeOfSupply || body.placeOfSupply || 'Delhi (07)',
    reasonHeading: details.reasonHeading || body.reasonHeading || 'Rate Difference',
    reasonDetails: details.reasonDetails || body.reasonDetails || '',
    copyType: details.copyType || body.copyType || 'ORIGINAL COPY',
    totalTaxableValue,
    grandTotalGst,
    tdsImpact,
    grandTotal,
    netAdjustmentAmount,
  };
}

// GET /api/v1/crm/credit-notes/next-code
crmCreditNotesRouter.get('/next-code', async (_req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Credit Notes are unavailable while the database is disconnected.', 503);
    }
    const year = new Date().getFullYear();
    const count = await CreditNoteModel.countDocuments();
    const sequence = String(count + 1).padStart(4, '0');
    const code = `CRN-${year}-${sequence}`;

    const shortYear = String(year).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1).padStart(2, '0');
    const crnSequence = String(count + 1).padStart(3, '0');
    const creditNoteNo = `NGW/CRD/${shortYear}-${nextShortYear}/${crnSequence}`;

    return successResponse(res, { code, creditNoteNo }, 'Next credit note code retrieved');
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to generate credit note code', 500);
  }
});

// GET /api/v1/crm/credit-notes
crmCreditNotesRouter.get('/', async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Credit Notes are unavailable while the database is disconnected.', 503);
    }
    const { search, status, page = '1', limit = '50' } = req.query;

    const query: Record<string, any> = { isDeleted: { $ne: true } };
    if (status && status !== 'All') {
      query.status = String(status);
    }
    if (search && String(search).trim()) {
      const safe = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { creditNoteNo: { $regex: safe, $options: 'i' } },
        { againstInvoiceNo: { $regex: safe, $options: 'i' } },
        { code: { $regex: safe, $options: 'i' } },
        { 'buyer.name': { $regex: safe, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));

    const [total, notes] = await Promise.all([
      CreditNoteModel.countDocuments(query),
      CreditNoteModel.find(query)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return successResponse(
      res,
      {
        items: notes,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
      'Credit notes retrieved'
    );
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to fetch credit notes', 500);
  }
});

// GET /api/v1/crm/credit-notes/:id
crmCreditNotesRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Credit Notes are unavailable while the database is disconnected.', 503);
    }
    const rawId = decodeURIComponent(req.params.id);

    let note = null;
    if (mongoose.isValidObjectId(rawId)) {
      note = await CreditNoteModel.findOne({ _id: rawId, isDeleted: { $ne: true } }).lean();
    }
    if (!note) {
      note = await CreditNoteModel.findOne({
        isDeleted: { $ne: true },
        $or: [{ code: rawId }, { creditNoteNo: rawId }],
      }).lean();
    }

    if (!note) {
      return errorResponse(res, 'Credit Note not found', 404);
    }

    return successResponse(res, note, 'Credit note retrieved');
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to fetch credit note', 500);
  }
});

// POST /api/v1/crm/credit-notes
crmCreditNotesRouter.post('/', async (req: Request, res: Response) => {
  try {
    const payload = normalizeCreditNotePayload(req.body || {});
    const taxIdError = validateBillingPartyTaxIds(payload, { allowBuyerPan: true });
    if (taxIdError) {
      return errorResponse(res, taxIdError, 400);
    }

    let againstInvoiceNo = String(payload.againstInvoiceNo || '').trim();
    if (payload.againstInvoiceId) {
      if (!mongoose.isValidObjectId(payload.againstInvoiceId)) return errorResponse(res, 'A valid Tax Invoice reference is required.', 400);
      const invoice = await TaxInvoiceModel.findById(payload.againstInvoiceId);
      if (!invoice) return errorResponse(res, 'Source Tax Invoice not found.', 404);
      payload.againstInvoiceNo = invoice.invoiceNo;
      payload.againstInvoiceDate = invoice.invoiceDate;
      againstInvoiceNo = invoice.invoiceNo;
    }
    try {
      await validateNoteCumulativeCap({
        model: CreditNoteModel,
        againstInvoiceNo,
        newAmount: Number(payload.grandTotal || 0),
      });
    } catch (validationErr: any) {
      return errorResponse(res, validationErr?.message || 'Credit Note validation failed.', 400);
    }

    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Credit Notes cannot be saved while the database is disconnected.', 503);
    }

    const created = await CreditNoteModel.create(payload);
    return successResponse(res, created, 'Credit Note created successfully', 201);
  } catch (err: any) {
    if (err?.code === 11000) {
      return errorResponse(res, 'A Credit Note with this number or code already exists.', 409);
    }
    return errorResponse(res, err?.message || 'Failed to create credit note', 500);
  }
});

// PUT /api/v1/crm/credit-notes/:id
crmCreditNotesRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const rawId = decodeURIComponent(req.params.id);
    const payload = normalizeCreditNotePayload(req.body || {});
    const taxIdError = validateBillingPartyTaxIds(payload, { allowBuyerPan: true });
    if (taxIdError) {
      return errorResponse(res, taxIdError, 400);
    }

    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Credit Notes cannot be updated while the database is disconnected.', 503);
    }

    const filter = mongoose.isValidObjectId(rawId)
      ? { _id: rawId, isDeleted: { $ne: true } }
      : { isDeleted: { $ne: true }, $or: [{ code: rawId }, { creditNoteNo: rawId }] };

    const existing = await CreditNoteModel.findOne(filter).lean() as any;
    if (!existing) {
      return errorResponse(res, 'Credit Note not found', 404);
    }

    const againstInvoiceNo = String(payload.againstInvoiceNo || '').trim();
    try {
      await validateNoteCumulativeCap({
        model: CreditNoteModel,
        againstInvoiceNo,
        newAmount: Number(payload.grandTotal || 0),
        excludeId: existing._id,
      });
    } catch (validationErr: any) {
      return errorResponse(res, validationErr?.message || 'Credit Note validation failed.', 400);
    }

    const updated = await CreditNoteModel.findOneAndUpdate(filter, payload, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return errorResponse(res, 'Credit Note not found', 404);
    }

    return successResponse(res, updated, 'Credit Note updated successfully');
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to update credit note', 500);
  }
});

// DELETE /api/v1/crm/credit-notes/:id
crmCreditNotesRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const rawId = decodeURIComponent(req.params.id);
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Credit Notes cannot be deleted while the database is disconnected.', 503);
    }

    const filter = mongoose.isValidObjectId(rawId)
      ? { _id: rawId }
      : { $or: [{ code: rawId }, { creditNoteNo: rawId }] };

    const deleted = await CreditNoteModel.findOneAndUpdate(filter, { isDeleted: true }, { new: true }).lean();
    if (!deleted) {
      return errorResponse(res, 'Credit Note not found', 404);
    }

    return successResponse(res, { id: rawId }, 'Credit Note deleted successfully');
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to delete credit note', 500);
  }
});

export default crmCreditNotesRouter;
