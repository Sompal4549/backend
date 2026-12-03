import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { EstimateModel } from '../../../models/estimate.model';
import { successResponse, errorResponse } from '../../../utils/api-response';
import { validateBillingPartyTaxIds } from '../../../utils/gst-validator';

export const crmEstimatesRouter = Router();

export const DEFAULT_ESTIMATE_PAYLOAD = {
  code: 'EST-2026-0001',
  estimateNo: 'DHIPL/EST/26-27/063',
  proformaInvoiceNo: 'DHIPL/EST/26-27/063',
  supplyDate: '20 Aug 2026',
  saleType: 'INTERSTATE',
  mode: 'Default' as const,
  seller: {
    name: 'Design House India Pvt. Ltd.',
    address: '12/51-52, Site-II, Loni Road Industrial Area, Mohan Nagar\nGhaziabad - 201007, INDIA\nState - Uttar Pradesh, State Code - 09',
    mobile: '9810247319',
    email: 'info@namogangewellness.com',
    website: 'www.namogangewellness.com',
    gstin: '09AAECD0371J1ZU',
  },
  buyer: {
    name: 'ASHA FOUNDATION',
    address: 'A 1/61 Ground Floor Panchsheel Enclave\nNew Delhi - 110017, Delhi, India',
    contactPerson: 'Divya K',
    email: 'ashafoundation.as@gmail.com',
    mobile: '8971144594',
    gstin: 'BJBPK4696K',
    stateCode: '07',
  },
  estimateDetails: {
    estimateNo: 'DHIPL/EST/26-27/063',
    estimateDate: '07 Aug 2026',
    typeOfSupply: 'INTERSTATE',
    supplyDate: '20 Aug 2026',
    createdDate: '07 Aug 2026',
    createdTime: '11:42 am',
    createdBy: 'Nidhi Sharma',
    placeOfSupply: 'Delhi',
    stateCode: '07',
    contactNo: '9220408164',
    stateOfSupply: 'Delhi',
    reverseCharge: 'No',
    copyType: 'ORIGINAL ESTIMATE',
  },
  shipmentDetails: {
    groupHeader: '9TH EDITION OF INTERNATIONAL HEALTH\nHall Nos. 12, Pragati Maidan\nNew Delhi - 110001, Delhi, India',
    contactPerson: 'Chiranjeev Sharma',
    contactNo: '9220408164',
    email: 'chiranjeev@namogangewellness.com',
    gstin: '09AAFCN9238F1Z6',
  },
  items: [
    {
      sNo: 1,
      description: 'EXHIBITION STALL CHARGES',
      subDescription: 'Stall No. Exhibition Stall Space (9 Sqm) Stall No 103 | Shell Space',
      hsn: '998596',
      qty: 1,
      unit: 'Nos',
      sizeH: '5',
      sizeW: '2',
      rate: 11000,
      discount: 0,
      amount: 99000,
      itemValueForTax: 11000,
      gstPercent: 18,
    },
  ],
  totalBasicAmount: 99000,
  totalDiscountAmount: 0,
  taxableAmount: 99000,
  totalGstAmount: 1980,
  cgstRate: 9,
  cgstAmount: 990,
  sgstRate: 9,
  sgstAmount: 990,
  igstRate: 0,
  igstAmount: 0,
  roundOff: 0,
  grandTotal: 100980,
  amountInWords: 'Rupees One Lakh Nine Hundred Eighty Only.',
  conditions: [
    'Payments should be made through crossed cheque/D.D./RTGS/NEFT payable at Ghaziabad, favouring Design House India Pvt. Ltd.',
    'Interest @24% p.a will be charged if the payment is not made within 7 days from the date of issue of bill.',
    'All Disputes are subject to Ghaziabad Jurisdiction.',
  ],
  paymentTerms: [
    'Advance Payment - 100%: Full payment is payable in advance on the same day of Proforma Invoice (PI) generation.',
    'TDS under Section 194C shall be deducted on the basic value only (excluding GST). Applicable rate: 2% for Companies/Firms/other entities and 1% for Individual/HUF.',
    'Please share the applicable TDS Certificate (Form 16A) after deduction.',
  ],
  bankDetails: {
    title: 'NGWPL BANK DETAILS',
    name: 'Punjab National Bank',
    accountName: 'Design House India Pvt. Ltd.',
    accountNo: '12005015000779',
    ifsc: 'PUNB0034100',
    branch: 'Ghaziabad, Mohan nagar',
  },
  signatures: [
    {
      title: "RECEIVER'S ACKNOWLEDGEMENT",
      body: 'Received the above goods / services in good condition.',
      footer: '(Signature & Company Seal)',
      isCompanySignature: false,
    },
    {
      title: 'FOR DESIGN HOUSE INDIA PVT. LTD.',
      body: '',
      footer: 'Authorized Signatory',
      isCompanySignature: true,
    },
  ],
  footerNote: 'This is a computer generated document and does not require a physical signature.',
  status: 'Draft' as const,
  createdBy: 'Nidhi Sharma',
};

let seededOnce = false;
async function ensureDefaultEstimate() {
  if (seededOnce) return;
  try {
    if (mongoose.connection.readyState !== 1) return;
    const count = await EstimateModel.countDocuments({ isDeleted: { $ne: true } });
    if (count === 0) {
      await EstimateModel.create(DEFAULT_ESTIMATE_PAYLOAD);
    }
    seededOnce = true;
  } catch (err: any) {
    console.warn('[CRM Estimates] Seed warning:', err?.message);
  }
}

function normalizeEstimatePayload(body: Record<string, any>) {
  const details = body.estimateDetails || {};
  const estimateNo = String(details.estimateNo || body.estimateNo || '').trim();
  const items = Array.isArray(body.items) ? body.items : [];
  const taxableAmount =
    body.taxableAmount !== undefined
      ? Number(body.taxableAmount) || 0
      : items.reduce((sum: number, it: any) => sum + (Number(it.amount) || 0), 0);
  const totalGstAmount =
    body.totalGstAmount !== undefined
      ? Number(body.totalGstAmount) || 0
      : Math.round((taxableAmount * 18) / 100);
  const grandTotal =
    body.grandTotal !== undefined ? Number(body.grandTotal) || 0 : taxableAmount + totalGstAmount;

  return {
    ...body,
    estimateNo: estimateNo || undefined,
    proformaInvoiceNo: body.proformaInvoiceNo || estimateNo || undefined,
    supplyDate: details.supplyDate || body.supplyDate || '',
    saleType: details.typeOfSupply || body.saleType || 'INTERSTATE',
    taxableAmount,
    totalGstAmount,
    grandTotal,
  };
}

// GET /api/v1/crm/estimates/next-code
crmEstimatesRouter.get('/next-code', async (_req: Request, res: Response) => {
  try {
    await ensureDefaultEstimate();
    const year = new Date().getFullYear();
    const count = mongoose.connection.readyState === 1 ? await EstimateModel.countDocuments() : 1;
    const sequence = String(count + 1).padStart(4, '0');
    const code = `EST-${year}-${sequence}`;

    const shortYear = String(year).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1).padStart(2, '0');
    const estSequence = String(count + 1).padStart(3, '0');
    const estimateNo = `DHIPL/EST/${shortYear}-${nextShortYear}/${estSequence}`;

    return successResponse(
      res,
      { code, estimateNo, proformaInvoiceNo: estimateNo },
      'Next estimate code retrieved'
    );
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to generate estimate code', 500);
  }
});

// GET /api/v1/crm/estimates/default
crmEstimatesRouter.get('/default', (_req: Request, res: Response) => {
  return successResponse(res, DEFAULT_ESTIMATE_PAYLOAD, 'Default estimate template retrieved');
});

// GET /api/v1/crm/estimates
crmEstimatesRouter.get('/', async (req: Request, res: Response) => {
  try {
    await ensureDefaultEstimate();
    const { search, status, page = '1', limit = '50' } = req.query;

    if (mongoose.connection.readyState !== 1) {
      return successResponse(res, { items: [DEFAULT_ESTIMATE_PAYLOAD], total: 1 }, 'Estimates retrieved');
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
        { estimateNo: { $regex: safe, $options: 'i' } },
        { proformaInvoiceNo: { $regex: safe, $options: 'i' } },
        { code: { $regex: safe, $options: 'i' } },
        { 'buyer.name': { $regex: safe, $options: 'i' } },
        { 'shipmentDetails.groupHeader': { $regex: safe, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));

    const [total, estimates] = await Promise.all([
      EstimateModel.countDocuments(query),
      EstimateModel.find(query)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return successResponse(
      res,
      {
        items: estimates,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
      'Estimates retrieved'
    );
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to fetch estimates', 500);
  }
});

// GET /api/v1/crm/estimates/:id
crmEstimatesRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    await ensureDefaultEstimate();
    const rawId = decodeURIComponent(req.params.id);

    if (mongoose.connection.readyState !== 1) {
      return successResponse(res, DEFAULT_ESTIMATE_PAYLOAD, 'Estimate retrieved');
    }

    let estimate = null;
    if (mongoose.isValidObjectId(rawId)) {
      estimate = await EstimateModel.findOne({ _id: rawId, isDeleted: { $ne: true } }).lean();
    }
    if (!estimate) {
      estimate = await EstimateModel.findOne({
        isDeleted: { $ne: true },
        $or: [{ code: rawId }, { estimateNo: rawId }, { proformaInvoiceNo: rawId }],
      }).lean();
    }

    if (!estimate) {
      return errorResponse(res, 'Estimate not found', 404);
    }

    return successResponse(res, estimate, 'Estimate retrieved');
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to fetch estimate', 500);
  }
});

// POST /api/v1/crm/estimates
crmEstimatesRouter.post('/', async (req: Request, res: Response) => {
  try {
    const payload = normalizeEstimatePayload(req.body || {});
    const taxIdError = validateBillingPartyTaxIds(payload, { allowBuyerPan: true });
    if (taxIdError) {
      return errorResponse(res, taxIdError, 400);
    }
    if (mongoose.connection.readyState !== 1) {
      return successResponse(res, { _id: `local-est-${Date.now()}`, ...payload }, 'Estimate saved', 201);
    }

    const created = await EstimateModel.create(payload);
    return successResponse(res, created, 'Estimate created successfully', 201);
  } catch (err: any) {
    if (err?.code === 11000) {
      return errorResponse(res, 'An Estimate with this number or code already exists.', 409);
    }
    return errorResponse(res, err?.message || 'Failed to create estimate', 500);
  }
});

// PUT /api/v1/crm/estimates/:id
crmEstimatesRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const rawId = decodeURIComponent(req.params.id);
    const payload = normalizeEstimatePayload(req.body || {});
    const taxIdError = validateBillingPartyTaxIds(payload, { allowBuyerPan: true });
    if (taxIdError) {
      return errorResponse(res, taxIdError, 400);
    }

    if (mongoose.connection.readyState !== 1) {
      return successResponse(res, { _id: rawId, ...payload }, 'Estimate updated');
    }

    const filter = mongoose.isValidObjectId(rawId)
      ? { _id: rawId, isDeleted: { $ne: true } }
      : {
          isDeleted: { $ne: true },
          $or: [{ code: rawId }, { estimateNo: rawId }, { proformaInvoiceNo: rawId }],
        };

    const updated = await EstimateModel.findOneAndUpdate(filter, payload, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return errorResponse(res, 'Estimate not found', 404);
    }

    return successResponse(res, updated, 'Estimate updated successfully');
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to update estimate', 500);
  }
});

// DELETE /api/v1/crm/estimates/:id
crmEstimatesRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const rawId = decodeURIComponent(req.params.id);
    if (mongoose.connection.readyState !== 1) {
      return successResponse(res, { id: rawId }, 'Estimate deleted');
    }

    const filter = mongoose.isValidObjectId(rawId)
      ? { _id: rawId }
      : { $or: [{ code: rawId }, { estimateNo: rawId }, { proformaInvoiceNo: rawId }] };

    const deleted = await EstimateModel.findOneAndUpdate(filter, { isDeleted: true }, { new: true }).lean();
    if (!deleted) {
      return errorResponse(res, 'Estimate not found', 404);
    }

    return successResponse(res, { id: rawId }, 'Estimate deleted successfully');
  } catch (err: any) {
    return errorResponse(res, err?.message || 'Failed to delete estimate', 500);
  }
});

export default crmEstimatesRouter;
