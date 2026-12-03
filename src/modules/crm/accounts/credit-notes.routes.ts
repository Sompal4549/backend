import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { CreditNoteModel } from '../../../models/credit-note.model';
import { successResponse, errorResponse } from '../../../utils/api-response';
import { validateBillingPartyTaxIds } from '../../../utils/gst-validator';
import { validateNoteCumulativeCap } from '../notes-validation';

export const crmCreditNotesRouter = Router();

export const DEFAULT_CREDIT_NOTE_PAYLOAD = {
  code: 'CRN-2026-0001',
  creditNoteNo: 'NGW/CRD/26-27/008',
  creditNoteDate: '11 Jul 2026',
  againstInvoiceNo: 'NGW/INV/26-27/042',
  againstInvoiceDate: '03 Jul 2026',
  adjustmentType: 'Against Invoice',
  originalInvoiceNo: 'NGW/INV/26-27/042',
  originalInvoiceDate: '03 Jul 2026',
  placeOfSupply: 'Delhi (07)',
  stateCode: '07',
  reasonHeading: 'Rate Difference',
  reasonDetails:
    'Service deficiency / Partial non-fulfillment of agreed exhibition services as approved by management.',
  copyType: 'ORIGINAL COPY',
  seller: {
    name: 'Design House India Pvt. Ltd.',
    address: '12/51-52, Site-II, Loni Road Industrial Area, Mohan Nagar\nGhaziabad - 201007, INDIA\nState - Uttar Pradesh, State Code - 09',
    mobile: '9810247319',
    gstin: '09AAECD0371J1ZU',
    email: 'info@namogangewellness.com',
    website: 'www.namogangewellness.com',
  },
  buyer: {
    name: 'RASHTRIYA SWAYAMSEVAK SANGH',
    address: 'Vill. Begumpur Roopchand Urf Sisouna Jatt\nJagner, - 246731, Uttar Pradesh, India',
    contactPerson: 'Mr. Manish Sirohi',
    email: 'manishsirohi021@gmail.com',
    mobile: '99494944949',
    gstin: '09ABCDE1234F1Z5',
    stateCode: '09',
  },
  creditNoteDetails: {
    againstInvoiceNo: 'NGW/INV/26-27/042',
    againstInvoiceDate: '03 Jul 2026',
    adjustmentType: 'Against Invoice',
    creditNoteNo: 'NGW/CRD/26-27/008',
    creditNoteDate: '11 Jul 2026',
    originalInvoiceNo: 'NGW/INV/26-27/042',
    originalInvoiceDate: '03 Jul 2026',
    placeOfSupply: 'Delhi (07)',
    reasonHeading: 'Rate Difference',
    reasonDetails:
      'Service deficiency / Partial non-fulfillment of agreed exhibition services as approved by management.',
    copyType: 'ORIGINAL COPY',
  },
  shipmentDetails: {
    groupHeader: '9TH EDITION OF INTERNATIONAL HEALTH',
    contactPerson: 'Chiranjeev Sharma',
    contactNo: '9220408164',
    email: 'chiranjeev@namogangewellness.com',
    gstin: '09AAFCN9238F1Z6',
  },
  items: [
    {
      sNo: 1,
      description: 'EXPO (IRWE GLOBAL EDITION)',
      subDescription: 'Stall Booking: 137 (Shell Space)',
      hsn: '998596',
      qty: 1,
      unit: 'Sqm',
      sizeH: '3m',
      sizeW: '3m',
      rate: 58706,
      discount: 0,
      amount: 58706,
    },
  ],
  totalTaxableValue: 58706,
  cgstRate: 9,
  cgstAmount: 5284,
  sgstRate: 9,
  sgstAmount: 5284,
  igstRate: 0,
  igstAmount: 0,
  grandTotalGst: 10567,
  tdsImpact: 0,
  grandTotal: 69273,
  netAdjustmentAmount: 69273,
  amountInWords: 'Rupees Sixty Nine Thousand Two Hundred Seventy Three Only.',
  conditions: [
    'This Credit Note is issued in accordance with Section 34 of the CGST Act, 2017.',
    'Credit note value will be adjusted against subsequent invoices or refunded as agreed.',
    'Booking / services adjustment is subject to company policy and management approval.',
    'Any discrepancy must be brought to notice within 7 days of receipt.',
    'All disputes are subject to Delhi Jurisdiction only.',
  ],
  paymentTerms: [
    'Adjustment: Full credit value is credited to the customer account ledger on the date of credit note generation.',
    'TDS / GST Adjustment: The applicable GST component will be adjusted in corresponding GSTR filings.',
    'Please reconcile your accounts and confirm ledger balance.',
  ],
  bankDetails: {
    title: 'NGWPL BANK DETAILS',
    name: 'Kotak Mahindra Bank',
    accountName: 'Namo Gange Wellness Pvt. Ltd.',
    accountNo: '6812013962',
    ifsc: 'KKBK0004584',
    branch: 'Jagriti Enclave Delhi',
  },
  contactBar: {
    phone: '+91 96549 00525',
    email: 'info@namogangewellness.com',
    website: 'www.namogangewellness.com',
  },
  signatures: [
    {
      title: 'PREPARED BY',
      body: 'Nitin / Finance Executive / 11 Jul 2026',
      footer: '(Signature)',
      isCompanySignature: false,
    },
    {
      title: 'REVIEWED BY',
      body: 'Nitin / Full Stack Developer / 11 Jul 2026',
      footer: '(Signature)',
      isCompanySignature: false,
    },
    {
      title: 'FOR NAMO GANGE WELLNESS PVT. LTD.',
      body: '',
      footer: 'Authorized Signatory',
      isCompanySignature: true,
    },
  ],
  registeredAddress:
    'First Floor, E-1, Opposite KFC, Kalkaji Main Market, South Delhi-110019, Delhi, India',
  footerNote: 'This is a computer generated document and does not require a physical signature.',
  status: 'Issued' as const,
  createdBy: 'Admin',
};

let seededOnce = false;
async function ensureDefaultCreditNote() {
  if (seededOnce) return;
  try {
    if (mongoose.connection.readyState !== 1) return;
    const count = await CreditNoteModel.countDocuments({ isDeleted: { $ne: true } });
    if (count === 0) {
      await CreditNoteModel.create(DEFAULT_CREDIT_NOTE_PAYLOAD);
    }
    seededOnce = true;
  } catch (err: any) {
    console.warn('[CRM CreditNotes] Seed warning:', err?.message);
  }
}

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
    await ensureDefaultCreditNote();
    const year = new Date().getFullYear();
    const count =
      mongoose.connection.readyState === 1 ? await CreditNoteModel.countDocuments() : 1;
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

// GET /api/v1/crm/credit-notes/default
crmCreditNotesRouter.get('/default', (_req: Request, res: Response) => {
  return successResponse(res, DEFAULT_CREDIT_NOTE_PAYLOAD, 'Default credit note template retrieved');
});

// GET /api/v1/crm/credit-notes
crmCreditNotesRouter.get('/', async (req: Request, res: Response) => {
  try {
    await ensureDefaultCreditNote();
    const { search, status, page = '1', limit = '50' } = req.query;

    if (mongoose.connection.readyState !== 1) {
      return successResponse(res, { items: [DEFAULT_CREDIT_NOTE_PAYLOAD], total: 1 }, 'Credit notes retrieved');
    }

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
    await ensureDefaultCreditNote();
    const rawId = decodeURIComponent(req.params.id);

    if (mongoose.connection.readyState !== 1) {
      return successResponse(res, DEFAULT_CREDIT_NOTE_PAYLOAD, 'Credit note retrieved');
    }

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

    const againstInvoiceNo = String(payload.againstInvoiceNo || '').trim();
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
      return successResponse(res, { _id: `local-cn-${Date.now()}`, ...payload }, 'Credit Note saved', 201);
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
      return successResponse(res, { _id: rawId, ...payload }, 'Credit Note updated');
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
      return successResponse(res, { id: rawId }, 'Credit Note deleted');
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
