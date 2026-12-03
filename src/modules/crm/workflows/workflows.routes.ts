import { Router } from 'express';
import { successResponse } from '../../../utils/api-response';
import {
  persistWorkflowInvoice,
  recordCustomerReceipt,
  recordExpense,
  recordVendorPayment,
} from '../accounts/accounts-ledger.service';
import { handleOperationalWorkflow } from '../crm-operations.service';
import { validateOptionalTaxIds } from '../../../utils/gst-validator';

export const crmWorkflowsRouter = Router();

crmWorkflowsRouter.post('/:form', async (req: any, res) => {
  const form = req.params.form;
  const body = req.body || {};
  const intent = String(body.intent || 'submit').toLowerCase();
  const payload = body.payload && typeof body.payload === 'object' ? body.payload : body;
  if (form === 'invoice' && payload && typeof payload === 'object') {
    const gstinError = validateOptionalTaxIds([{ label: 'Seller GSTIN', value: payload.seller?.gstin }]);
    if (gstinError) {
      return res.status(400).json({ success: false, message: gstinError });
    }
  }
  let id = `WF-${Date.now().toString().slice(-4)}`;

  try {
    if (form === 'invoice' && payload && typeof payload === 'object') {
      id = await persistWorkflowInvoice(intent, payload);
    } else if (form === 'receipt' && payload && typeof payload === 'object') {
      const saved = await recordCustomerReceipt(intent, payload);
      id = saved.id;
    } else if (form === 'vendorPayment' && payload && typeof payload === 'object') {
      const saved = await recordVendorPayment(intent, payload);
      id = saved.id;
    } else if (form === 'expense' && payload && typeof payload === 'object') {
      const saved = await recordExpense(intent, payload);
      id = saved.id;
    } else if (payload && typeof payload === 'object') {
      const opId = await handleOperationalWorkflow(form, intent, payload, req.crmActor?.name || 'System');
      if (opId) id = opId;
    }
    const { CrmRecord } = await import('../../../models/crm-record.model');
    await CrmRecord.create({
      key: `workflow.${form}.${id}`,
      data: { id, form, submittedAt: new Date().toISOString(), ...body }
    });
  } catch (err) {
    console.error(`[crmWorkflowsRouter] error handling ${form}:`, err);
    if (form === 'invoice' || form === 'receipt' || form === 'vendorPayment' || form === 'expense') {
      return res.status(500).json({
        success: false,
        message: err instanceof Error ? err.message : `Failed to persist ${form}.`,
      });
    }
  }
  return successResponse(
    res,
    { id, form, submittedAt: new Date().toISOString(), data: body },
    `Workflow for ${form} processed successfully`,
    201
  );
});

export default crmWorkflowsRouter;
