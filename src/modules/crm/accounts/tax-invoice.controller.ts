import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import TaxInvoice from '../../../models/tax-invoice.model';
import { ClientModel } from '../../../models/client.model';
import { validateBillingPartyTaxIds } from '../../../utils/gst-validator';
import DeliveryChallan from '../../../models/delivery-challan.model';

// @desc    Get all tax invoices
// @route   GET /api/v1/crm/tax-invoices
export const getTaxInvoices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      search,
      status,
      client,
      site,
      sort = '-createdAt',
      page = 1,
      limit = 50,
    } = req.query;

    const query: Record<string, any> = {};

    if (search && String(search).trim()) {
      const safeSearch = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { invoiceNo: { $regex: safeSearch, $options: 'i' } },
        { code: { $regex: safeSearch, $options: 'i' } },
        { poNo: { $regex: safeSearch, $options: 'i' } },
        { 'buyer.company': { $regex: safeSearch, $options: 'i' } },
        { 'buyer.name': { $regex: safeSearch, $options: 'i' } },
        { 'buyer.contactPerson': { $regex: safeSearch, $options: 'i' } },
      ];
    }

    if (status && status !== 'All') query.status = status;

    if (client) {
      if (String(client).match(/^[0-9a-fA-F]{24}$/)) {
        query.client = client;
      } else {
        const safeClient = String(client).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        query['buyer.company'] = { $regex: safeClient, $options: 'i' };
      }
    }

    if (site && String(site).match(/^[0-9a-fA-F]{24}$/)) {
      query.site = site;
    }

    const total = await TaxInvoice.countDocuments(query);
    let q = TaxInvoice.find(query)
      .sort(String(sort))
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    if (mongoose.models.Client) {
      q = q.populate('client', 'name contact phone email city');
    }
    if (mongoose.models.Site) {
      q = q.populate('site', 'name code location');
    }
    if (mongoose.models.DeliveryChallan) q = q.populate('deliveryChallanId', 'challanNo productionOrderId jobOrderId estimateId');

    const invoices = await q;

    res.status(200).json({
      success: true,
      count: invoices.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)) || 1,
      data: invoices,
    });
  } catch (error) {
    console.error('getTaxInvoices error:', error);
    next(error);
  }
};

// @desc    Get single tax invoice by ID or code/invoiceNo
// @route   GET /api/v1/crm/tax-invoices/:id
export const getTaxInvoiceById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    let q;

    if (String(id).match(/^[0-9a-fA-F]{24}$/)) {
      q = TaxInvoice.findById(id);
    } else {
      q = TaxInvoice.findOne({
        $or: [{ code: id }, { invoiceNo: id }],
      });
    }

    if (mongoose.models.Client) {
      q = q.populate('client', 'name contact phone email city');
    }
    if (mongoose.models.Site) {
      q = q.populate('site', 'name code location');
    }
    if (mongoose.models.DeliveryChallan) q = q.populate('deliveryChallanId', 'challanNo productionOrderId jobOrderId estimateId');

    const invoice = await q;

    if (!invoice) {
      const [{ InvoiceModel }, { CrmRecord }] = await Promise.all([
        import('../../../models/invoice.model'),
        import('../../../models/crm-record.model'),
      ]);
      const [stdInv, wfRec]: [any, any] = await Promise.all([
        InvoiceModel.findOne({ invoiceNumber: id }).lean(),
        CrmRecord.findOne({ key: `workflow.invoice.${id}` }).lean(),
      ]);
      const wfPayload = wfRec?.data?.payload || wfRec?.data?.data || wfRec?.data;
      if (stdInv || wfPayload) {
        const billName =
          stdInv?.billingAddress?.name || wfPayload?.client || 'Client';
        const itemsSrc = stdInv?.items || wfPayload?.lines || [];
        const mappedItems = itemsSrc.map((it: any, idx: number) => {
          const qty = Number(it.quantity ?? it.qty ?? 1);
          const rate = Number(it.price ?? it.rate ?? 0);
          const disc = Number(it.discount ?? 0);
          return {
            sNo: idx + 1,
            description: it.title || it.name || 'Item',
            subDescription: it.spec || '',
            hsn: it.hsn || '8419',
            qty,
            unit: it.unit || 'Nos',
            rate,
            discount: disc,
            amount: Math.max(0, qty * rate - disc),
            isPercentage: false,
            type: 'item',
          };
        });
        const taxable = Number(
          stdInv?.subtotal ?? mappedItems.reduce((s: number, i: any) => s + Number(i.amount || 0), 0)
        );
        const gstTotal = Number(stdInv?.taxAmount ?? Math.round(taxable * 0.18));
        const grand = Number(stdInv?.totalAmount ?? Math.round(taxable + gstTotal));
        return res.status(200).json({
          success: true,
          data: {
            _id: stdInv?._id || wfRec?._id || id,
            code: id,
            invoiceNo: stdInv?.invoiceNumber || wfPayload?.id || id,
            invoiceDate: (stdInv?.createdAt ? new Date(stdInv.createdAt) : new Date()).toISOString().slice(0, 10),
            poNo: wfPayload?.source || '',
            deliveryChallanNo: '',
            supplyDate: wfPayload?.date || '',
            ewayBillNo: '',
            placeOfSupply: wfPayload?.placeOfSupply || stdInv?.billingAddress?.state || 'Delhi (07)',
            stateOfSupply: wfPayload?.placeOfSupply || stdInv?.billingAddress?.state || 'Delhi',
            reverseCharge: 'No',
            copyType: 'ORIGINAL INVOICE',
            isInterstate: false,
            seller: wfPayload?.seller || undefined,
            buyer: {
              name: billName,
              company: billName,
              address: stdInv?.billingAddress?.address || wfPayload?.city || '',
              contactPerson: billName,
              email: '',
              mobile: stdInv?.billingAddress?.phone || '',
              gstin: stdInv?.gstNumber || '',
              stateCode: '',
            },
            items: mappedItems,
            subTotal: taxable,
            taxableAmount: taxable,
            cgstRate: 9,
            cgstAmount: Math.round(gstTotal / 2),
            sgstRate: 9,
            sgstAmount: Math.round(gstTotal / 2),
            igstRate: 0,
            igstAmount: 0,
            grandTotal: grand,
          },
        });
      }
      return res.status(404).json({
        success: false,
        message: 'Tax Invoice not found',
      });
    }

    res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    console.error('getTaxInvoiceById error:', error);
    next(error);
  }
};

// @desc    Create new tax invoice
// @route   POST /api/v1/crm/tax-invoices
export const createTaxInvoice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const invoiceData = { ...req.body };
    if (invoiceData.deliveryChallanId) {
      if (!mongoose.isValidObjectId(invoiceData.deliveryChallanId)) {
        return res.status(400).json({ success: false, message: 'A valid Delivery Challan reference is required.' });
      }
      const challan = await DeliveryChallan.findById(invoiceData.deliveryChallanId);
      if (!challan) return res.status(404).json({ success: false, message: 'Source Delivery Challan not found.' });
      invoiceData.deliveryChallanNo = challan.challanNo;
      invoiceData.poNo = challan.poNo;
      invoiceData.productionOrderId = challan.productionOrderId;
      invoiceData.jobOrderId = challan.jobOrderId;
      invoiceData.estimateId = challan.estimateId;
      invoiceData.client = challan.client;
      invoiceData.site = challan.site;
    }
    const taxIdError = validateBillingPartyTaxIds(invoiceData, { allowBuyerPan: true });
    if (taxIdError) {
      return res.status(400).json({ success: false, message: taxIdError });
    }

    if (invoiceData.client && String(invoiceData.client).match(/^[0-9a-fA-F]{24}$/)) {
      const clientDoc = await ClientModel.findById(invoiceData.client);
      if (clientDoc && !invoiceData.buyer?.company) {
        if (!invoiceData.buyer) invoiceData.buyer = {};
        invoiceData.buyer.company = clientDoc.name;
      }
    }

    const invoice = await TaxInvoice.create(invoiceData);

    res.status(201).json({
      success: true,
      message: 'Tax Invoice created successfully',
      data: invoice,
    });
  } catch (error) {
    console.error('createTaxInvoice error:', error);
    next(error);
  }
};

// @desc    Update tax invoice
// @route   PUT /api/v1/crm/tax-invoices/:id
export const updateTaxInvoice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const taxIdError = validateBillingPartyTaxIds(req.body, { allowBuyerPan: true });
    if (taxIdError) {
      return res.status(400).json({ success: false, message: taxIdError });
    }
    let invoice = await TaxInvoice.findById(id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Tax Invoice not found',
      });
    }

    invoice = await TaxInvoice.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Tax Invoice updated successfully',
      data: invoice,
    });
  } catch (error) {
    console.error('updateTaxInvoice error:', error);
    next(error);
  }
};

// @desc    Delete tax invoice
// @route   DELETE /api/v1/crm/tax-invoices/:id
export const deleteTaxInvoice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const invoice = await TaxInvoice.findById(id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Tax Invoice not found',
      });
    }

    await TaxInvoice.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Tax Invoice deleted successfully',
    });
  } catch (error) {
    console.error('deleteTaxInvoice error:', error);
    next(error);
  }
};

// @desc    Get next tax invoice code & invoice number
// @route   GET /api/v1/crm/tax-invoices/next-code
export const getNextTaxInvoiceCode = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const year = new Date().getFullYear();
    const count = await TaxInvoice.countDocuments();
    const sequence = String(count + 1).padStart(4, '0');
    const code = `INV-${year}-${sequence}`;

    const shortYear = String(new Date().getFullYear()).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1);
    const invSequence = String(count + 1).padStart(3, '0');
    const invoiceNo = `DHIPL/INV/${shortYear}-${nextShortYear}/${invSequence}`;

    res.status(200).json({
      success: true,
      data: { code, invoiceNo },
    });
  } catch (error) {
    console.error('getNextTaxInvoiceCode error:', error);
    next(error);
  }
};
