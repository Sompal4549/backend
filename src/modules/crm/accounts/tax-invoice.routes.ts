import { Router } from 'express';
import {
  getTaxInvoices,
  getTaxInvoiceById,
  createTaxInvoice,
  updateTaxInvoice,
  deleteTaxInvoice,
  getNextTaxInvoiceCode,
} from './tax-invoice.controller';
import { successResponse } from '../../../utils/api-response';
import TaxInvoice from '../../../models/tax-invoice.model';

export const crmTaxInvoiceRouter = Router();

crmTaxInvoiceRouter.route('/next-code').get(getNextTaxInvoiceCode);
crmTaxInvoiceRouter.route('/').get(getTaxInvoices).post(createTaxInvoice);
crmTaxInvoiceRouter.route('/:id').get(getTaxInvoiceById).put(updateTaxInvoice).delete(deleteTaxInvoice);

crmTaxInvoiceRouter.post('/:id/reminder', async (req, res) => {
  try {
    const { id } = req.params;
    const idQuery = String(id).match(/^[0-9a-fA-F]{24}$/)
      ? { _id: id }
      : { $or: [{ code: id }, { invoiceNo: id }] };
    const invoice: any = await TaxInvoice.findOne(idQuery).lean();
    if (!invoice) {
      return res.status(404).json({ success: false, message: `Invoice ${id} not found` });
    }

    const to = invoice.buyer?.email || invoice.buyer?.mobile || invoice.buyer?.contactPerson || '';
    const amount = Number(invoice.grandTotal || invoice.totalAmount || 0);
    const reminder = {
      invoiceId: String(invoice._id),
      code: invoice.code || invoice.invoiceNo || id,
      to,
      amount,
      sentAt: new Date().toISOString(),
      sentBy: (req as any).crmActor?.name || 'System',
      channel: invoice.buyer?.email ? 'email' : 'whatsapp',
    };

    return successResponse(res, reminder, 'Payment reminder sent');
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to send reminder' });
  }
});

export default crmTaxInvoiceRouter;
