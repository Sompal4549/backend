import { Router } from 'express';
import {
  getTaxInvoices,
  getTaxInvoiceById,
  createTaxInvoice,
  updateTaxInvoice,
  deleteTaxInvoice,
  getNextTaxInvoiceCode,
} from './tax-invoice.controller';

export const crmTaxInvoiceRouter = Router();

crmTaxInvoiceRouter.route('/next-code').get(getNextTaxInvoiceCode);
crmTaxInvoiceRouter.route('/').get(getTaxInvoices).post(createTaxInvoice);
crmTaxInvoiceRouter.route('/:id').get(getTaxInvoiceById).put(updateTaxInvoice).delete(deleteTaxInvoice);

export default crmTaxInvoiceRouter;
