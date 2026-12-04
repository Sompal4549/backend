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
import { InvoiceModel } from '../../../models/invoice.model';
import { sendEmail } from '../../../services/email.service';

export const crmTaxInvoiceRouter = Router();

crmTaxInvoiceRouter.route('/next-code').get(getNextTaxInvoiceCode);
crmTaxInvoiceRouter.route('/').get(getTaxInvoices).post(createTaxInvoice);
crmTaxInvoiceRouter.route('/:id').get(getTaxInvoiceById).put(updateTaxInvoice).delete(deleteTaxInvoice);

crmTaxInvoiceRouter.post('/:id/reminder', async (req, res) => {
  try {
    const { id } = req.params;
    const idQuery = String(id).match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { $or: [{ code: id }, { invoiceNo: id }] };
    const invoice: any = await TaxInvoice.findOne(idQuery).lean();
    if (!invoice) {
      const legacy: any = await InvoiceModel.findOne({ invoiceNumber: id }).populate('lead', 'name email').lean();
      if (!legacy) return res.status(404).json({ success: false, message: `Invoice ${id} not found` });
      const recipient = legacy.lead?.email || legacy.billingAddress?.email;
      if (!recipient)
        return res.status(400).json({
          success: false,
          message: 'Invoice has no client email address',
        });
      const total = Number(legacy.totalAmount || 0).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
      });
      await sendEmail(
        recipient,
        `Payment reminder: Invoice ${legacy.invoiceNumber}`,
        `Dear ${legacy.lead?.name || legacy.billingAddress?.name || 'Client'}, this is a payment reminder for invoice ${legacy.invoiceNumber}. Amount due: ${total}.`,
      );
      return successResponse(
        res,
        {
          invoiceId: String(legacy._id),
          code: legacy.invoiceNumber,
          to: recipient,
          channel: 'email',
        },
        'Payment reminder sent',
      );
    }

    const to = invoice.buyer?.email || '';
    if (!to)
      return res.status(400).json({
        success: false,
        message: 'Invoice has no client email address',
      });
    const amount = Number(invoice.grandTotal || invoice.totalAmount || 0);
    await sendEmail(
      to,
      `Payment reminder: Invoice ${invoice.invoiceNo || invoice.code || id}`,
      `Dear ${invoice.buyer?.name || invoice.buyer?.company || 'Client'}, this is a payment reminder for invoice ${invoice.invoiceNo || invoice.code || id}. Amount due: ₹${amount.toLocaleString('en-IN')}.`,
    );
    const reminder = {
      invoiceId: String(invoice._id),
      code: invoice.code || invoice.invoiceNo || id,
      to,
      amount,
      sentAt: new Date().toISOString(),
      sentBy: (req as any).crmActor?.name || 'System',
      channel: 'email',
    };

    return successResponse(res, reminder, 'Payment reminder sent');
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: err?.message || 'Failed to send reminder',
    });
  }
});

export default crmTaxInvoiceRouter;
