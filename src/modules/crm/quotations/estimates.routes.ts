import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { EstimateModel } from '../../../models/estimate.model';
import { ClientModel } from '../../../models/client.model';
import { LeadModel } from '../../../models/lead.model';
import { successResponse, errorResponse } from '../../../utils/api-response';
import { validateBillingPartyTaxIds } from '../../../utils/gst-validator';

export const crmEstimatesRouter = Router();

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
    clientId: body.clientId || null,
    estimateNo: estimateNo || undefined,
    proformaInvoiceNo: body.proformaInvoiceNo || estimateNo || undefined,
    supplyDate: details.supplyDate || body.supplyDate || '',
    saleType: details.typeOfSupply || body.saleType || 'INTERSTATE',
    taxableAmount,
    totalGstAmount,
    grandTotal,
  };
}

async function validateEstimateClient(clientId: unknown) {
  if (!clientId) return null;
  if (!mongoose.isValidObjectId(clientId)) return 'A valid Client reference is required.';
  const client = await ClientModel.findOne({ _id: clientId, isDeleted: { $ne: true } }).select('_id');
  if (client) return null;
  const lead = await LeadModel.findOne({ _id: clientId, isDeleted: { $ne: true } }).select('_id');
  return lead ? null : 'Client not found.';
}

// GET /api/v1/crm/estimates/next-code
crmEstimatesRouter.get('/next-code', async (_req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Estimates are unavailable while the database is disconnected.', 503);
    }
    const year = new Date().getFullYear();
    const count = await EstimateModel.countDocuments();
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

// GET /api/v1/crm/estimates
crmEstimatesRouter.get('/', async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Estimates are unavailable while the database is disconnected.', 503);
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
    if (mongoose.connection.readyState !== 1) {
      return errorResponse(res, 'Estimates are unavailable while the database is disconnected.', 503);
    }
    const rawId = decodeURIComponent(req.params.id);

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
      return errorResponse(res, 'Estimates cannot be saved while the database is disconnected.', 503);
    }

    const clientError = await validateEstimateClient(payload.clientId);
    if (clientError) return errorResponse(res, clientError, 400);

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
      return errorResponse(res, 'Estimates cannot be updated while the database is disconnected.', 503);
    }

    const clientError = await validateEstimateClient(payload.clientId);
    if (clientError) return errorResponse(res, clientError, 400);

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
      return errorResponse(res, 'Estimates cannot be deleted while the database is disconnected.', 503);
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
