import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { allocateDebitNoteSequence, DebitNoteModel } from '../../../models/debit-note.model';
import { successResponse, errorResponse } from '../../../utils/api-response';
import { validateBillingPartyTaxIds } from '../../../utils/gst-validator';
import { validateNoteCumulativeCap } from '../notes-validation';
import TaxInvoiceModel from '../../../models/tax-invoice.model';

export const crmDebitNotesRouter = Router();


function normalizeDebitNotePayload(body: Record<string, any>) {
  const details = body.debitNoteDetails || {};
  const debitNoteNo = String(details.debitNoteNo || body.debitNoteNo || '').trim();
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
    debitNoteDetails: {
      ...details,
      debitNoteNo: debitNoteNo || undefined,
      debitNoteDate: details.debitNoteDate || body.debitNoteDate || '',
      againstInvoiceNo: details.againstInvoiceNo || body.againstInvoiceNo || '',
      againstInvoiceDate: details.againstInvoiceDate || body.againstInvoiceDate || '',
      adjustmentType: details.adjustmentType || body.adjustmentType || 'Against Invoice',
      originalInvoiceNo: details.originalInvoiceNo || body.originalInvoiceNo || '',
      originalInvoiceDate: details.originalInvoiceDate || body.originalInvoiceDate || '',
      placeOfSupply: details.placeOfSupply || body.placeOfSupply || 'Delhi (07)',
      reasonHeading: details.reasonHeading || body.reasonHeading || 'Rate Difference',
      reasonDetails: details.reasonDetails || body.reasonDetails || '',
      copyType: details.copyType || body.copyType || 'ORIGINAL COPY',
    },
    debitNoteNo: debitNoteNo || undefined,
    debitNoteDate: details.debitNoteDate || body.debitNoteDate || '',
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

// GET /api/v1/crm/debit-notes/next-code
crmDebitNotesRouter.get('/next-code', async (_req: Request, res: Response) => {
  try {
    const sequence = await allocateDebitNoteSequence();
    const year = new Date().getFullYear();
    const code = `DN-${year}-${String(sequence).padStart(4, '0')}`;

    const shortYear = String(year).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1).padStart(2, '0');
    const dnSequence = String(sequence).padStart(3, '0');
    const debitNoteNo = `NGW/DN/${shortYear}-${nextShortYear}/${dnSequence}`;

    return successResponse(res, { code, debitNoteNo }, 'Next debit note code retrieved');
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to generate debit note code', 500);
  }
});

// GET /api/v1/crm/debit-notes
crmDebitNotesRouter.get('/', async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Debit Notes are unavailable while the database is disconnected.', 503);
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
        { debitNoteNo: { $regex: safe, $options: 'i' } },
        { againstInvoiceNo: { $regex: safe, $options: 'i' } },
        { code: { $regex: safe, $options: 'i' } },
        { 'buyer.name': { $regex: safe, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));

    const [total, notes] = await Promise.all([
      DebitNoteModel.countDocuments(query),
      DebitNoteModel.find(query)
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
      'Debit notes retrieved'
    );
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to fetch debit notes', 500);
  }
});

// GET /api/v1/crm/debit-notes/:id
crmDebitNotesRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Debit Notes are unavailable while the database is disconnected.', 503);
    }
    const rawId = decodeURIComponent(req.params.id);

    let note = null;
    if (mongoose.isValidObjectId(rawId)) {
      note = await DebitNoteModel.findOne({ _id: rawId, isDeleted: { $ne: true } }).lean();
    }
    if (!note) {
      note = await DebitNoteModel.findOne({
        isDeleted: { $ne: true },
        $or: [{ code: rawId }, { debitNoteNo: rawId }],
      }).lean();
    }

    if (!note) {
      return errorResponse(res, 'Debit Note not found', 404);
    }

    return successResponse(res, note, 'Debit note retrieved');
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to fetch debit note', 500);
  }
});

// POST /api/v1/crm/debit-notes
crmDebitNotesRouter.post('/', async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Debit Notes cannot be saved while the database is disconnected.', 503);
    }
    const payload = normalizeDebitNotePayload(req.body || {});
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
        model: DebitNoteModel,
        againstInvoiceNo,
        newAmount: Number(payload.grandTotal || 0),
      });
    } catch (validationErr: any) {
      return errorResponse(res, validationErr?.message || 'Debit Note validation failed.', 400);
    }

    const created = await DebitNoteModel.create(payload);
    return successResponse(res, created, 'Debit Note created successfully', 201);
  } catch (err: any) {
    if (err?.code === 11000) {
      return errorResponse(res, 'A Debit Note with this number or code already exists.', 409);
    }
    return errorResponse(res, err?.message || 'Failed to create debit note', 500);
  }
});

// PUT /api/v1/crm/debit-notes/:id
crmDebitNotesRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Debit Notes cannot be updated while the database is disconnected.', 503);
    }
    const rawId = decodeURIComponent(req.params.id);
    const payload = normalizeDebitNotePayload(req.body || {});
    const taxIdError = validateBillingPartyTaxIds(payload, { allowBuyerPan: true });
    if (taxIdError) {
      return errorResponse(res, taxIdError, 400);
    }

    const filter = mongoose.isValidObjectId(rawId)
      ? { _id: rawId, isDeleted: { $ne: true } }
      : { isDeleted: { $ne: true }, $or: [{ code: rawId }, { debitNoteNo: rawId }] };

    const existing = await DebitNoteModel.findOne(filter).lean() as any;
    if (!existing) {
      return errorResponse(res, 'Debit Note not found', 404);
    }

    const againstInvoiceNo = String(payload.againstInvoiceNo || '').trim();
    try {
      await validateNoteCumulativeCap({
        model: DebitNoteModel,
        againstInvoiceNo,
        newAmount: Number(payload.grandTotal || 0),
        excludeId: existing._id,
      });
    } catch (validationErr: any) {
      return errorResponse(res, validationErr?.message || 'Debit Note validation failed.', 400);
    }

    const updated = await DebitNoteModel.findOneAndUpdate(filter, payload, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return errorResponse(res, 'Debit Note not found', 404);
    }

    return successResponse(res, updated, 'Debit Note updated successfully');
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to update debit note', 500);
  }
});

// DELETE /api/v1/crm/debit-notes/:id
crmDebitNotesRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Debit Notes cannot be deleted while the database is disconnected.', 503);
    }
    const rawId = decodeURIComponent(req.params.id);

    const filter = mongoose.isValidObjectId(rawId)
      ? { _id: rawId }
      : { $or: [{ code: rawId }, { debitNoteNo: rawId }] };

    const deleted = await DebitNoteModel.findOneAndUpdate(filter, { isDeleted: true }, { new: true }).lean();
    if (!deleted) {
      return errorResponse(res, 'Debit Note not found', 404);
    }

    return successResponse(res, { id: rawId }, 'Debit Note deleted successfully');
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to delete debit note', 500);
  }
});

export default crmDebitNotesRouter;

