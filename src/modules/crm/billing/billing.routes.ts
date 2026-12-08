import { Router, type NextFunction, type Request, type Response } from 'express';
import type { Model } from 'mongoose';
import { TaxInvoiceModel } from '../../../models/tax-invoice.model';
import { CrmProformaInvoiceModel } from './proforma-invoice.model';
import { CreditNoteModel } from '../../../models/credit-note.model';
import { validateBillingPartyTaxIds } from '../../../utils/gst-validator';

interface BillingRouterConfig {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>;
  label: string;
  numberField: 'invoiceNo' | 'proformaNo' | 'creditNoteNo';
  codePrefix: string;
  numberSegment: string;
  searchFields: string[];
  clientNameField: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isObjectId(value: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(value);
}

/**
 * Shared CRUD + next-code router factory for CRM billing documents
 * (Tax Invoice, Proforma Invoice, Credit Note).
 */
function createBillingRouter(config: BillingRouterConfig): Router {
  const router = Router();
  const { model, label, numberField, codePrefix, numberSegment, searchFields, clientNameField } = config;

  function findDocByIdOrCode(id: string) {
    if (isObjectId(id)) {
      return model.findById(id);
    }
    return model.findOne({ $or: [{ code: id }, { [numberField]: id }] });
  }

  router.get('/next-code', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const year = new Date().getFullYear();
      const count = await model.countDocuments();
      const sequence = String(count + 1).padStart(4, '0');
      const code = `${codePrefix}-${year}-${sequence}`;

      const shortYear = String(year).slice(-2);
      const nextShortYear = String(Number(shortYear) + 1);
      const docSequence = String(count + 1).padStart(3, '0');
      const docNo = `DHIPL/${numberSegment}/${shortYear}-${nextShortYear}/${docSequence}`;

      res.status(200).json({
        success: true,
        data: { code, [numberField]: docNo },
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { search, status, client, site, sort = '-createdAt', page = '1', limit = '50' } = req.query;
      const query: Record<string, unknown> = {};

      if (search && String(search).trim()) {
        const safe = escapeRegex(String(search).trim());
        query.$or = searchFields.map((field) => ({ [field]: { $regex: safe, $options: 'i' } }));
      }

      if (status && status !== 'All') {
        query.status = String(status);
      }

      if (client) {
        const clientStr = String(client).trim();
        if (isObjectId(clientStr)) {
          query.client = clientStr;
        } else if (clientStr) {
          query[clientNameField] = { $regex: escapeRegex(clientStr), $options: 'i' };
        }
      }

      if (site && isObjectId(String(site))) {
        query.site = String(site);
      }

      const pageNum = Math.max(1, Number(page) || 1);
      const limitNum = Math.max(1, Math.min(100, Number(limit) || 50));

      const total = await model.countDocuments(query);
      const docs = await model
        .find(query)
        .sort(String(sort))
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean();

      res.status(200).json({
        success: true,
        count: docs.length,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        data: docs,
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = { ...(req.body as Record<string, unknown>) };
      const taxIdError = validateBillingPartyTaxIds(payload, { allowBuyerPan: true });
      if (taxIdError) {
        res.status(400).json({ success: false, message: taxIdError });
        return;
      }
      const count = await model.countDocuments();
      const year = new Date().getFullYear();
      const shortYear = String(year).slice(-2);
      const nextShortYear = String(Number(shortYear) + 1);

      if (!payload.code) {
        payload.code = `${codePrefix}-${year}-${String(count + 1).padStart(4, '0')}`;
      }
      if (!payload[numberField]) {
        payload[numberField] = `DHIPL/${numberSegment}/${shortYear}-${nextShortYear}/${String(count + 1).padStart(3, '0')}`;
      }

      const created = await model.create(payload);
      res.status(201).json({
        success: true,
        message: `${label} created successfully`,
        data: created,
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const doc = await findDocByIdOrCode(id);

      if (!doc) {
        res.status(404).json({ success: false, message: `${label} not found` });
        return;
      }

      res.status(200).json({ success: true, data: doc });
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const taxIdError = validateBillingPartyTaxIds(req.body as Record<string, unknown>, { allowBuyerPan: true });
      if (taxIdError) {
        res.status(400).json({ success: false, message: taxIdError });
        return;
      }
      const existing = await findDocByIdOrCode(id);
      if (!existing) {
        res.status(404).json({ success: false, message: `${label} not found` });
        return;
      }

      const updated = await model.findByIdAndUpdate(existing._id, req.body, {
        new: true,
        runValidators: true,
      });

      res.status(200).json({
        success: true,
        message: `${label} updated successfully`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const existing = await findDocByIdOrCode(id);
      if (!existing) {
        res.status(404).json({ success: false, message: `${label} not found` });
        return;
      }

      await model.findByIdAndDelete(existing._id);
      res.status(200).json({ success: true, message: `${label} deleted successfully` });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

export const crmTaxInvoiceRouter = createBillingRouter({
  model: TaxInvoiceModel,
  label: 'Tax Invoice',
  numberField: 'invoiceNo',
  codePrefix: 'INV',
  numberSegment: 'INV',
  searchFields: ['invoiceNo', 'code', 'poNo', 'buyer.company', 'buyer.name', 'buyer.contactPerson'],
  clientNameField: 'buyer.company',
});

export const crmProformaInvoiceRouter = createBillingRouter({
  model: CrmProformaInvoiceModel,
  label: 'Proforma Invoice',
  numberField: 'proformaNo',
  codePrefix: 'PI',
  numberSegment: 'PI',
  searchFields: ['proformaNo', 'code', 'buyer.name', 'buyer.contactPerson'],
  clientNameField: 'buyer.name',
});

export const crmCreditNoteRouter = createBillingRouter({
  model: CreditNoteModel,
  label: 'Credit Note',
  numberField: 'creditNoteNo',
  codePrefix: 'CN',
  numberSegment: 'CRD',
  searchFields: ['creditNoteNo', 'againstInvoiceNo', 'code', 'buyer.name'],
  clientNameField: 'buyer.name',
});
