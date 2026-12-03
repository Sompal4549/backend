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
import { readIdempotencyKey, runIdempotent } from '../idempotency.util';

export const crmWorkflowsRouter = Router();

const FINANCIAL_FORMS = ['invoice', 'receipt', 'vendorPayment', 'expense'];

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

  if (FINANCIAL_FORMS.includes(form)) {
    const idempotencyKey = readIdempotencyKey(req);
    try {
      const outcome = await runIdempotent(form, idempotencyKey, payload, async () => {
        let id = `WF-${Date.now().toString().slice(-4)}`;
        if (form === 'invoice') {
          id = await persistWorkflowInvoice(intent, payload);
        } else if (form === 'receipt') {
          const saved = await recordCustomerReceipt(intent, payload);
          id = saved.id;
        } else if (form === 'vendorPayment') {
          const saved = await recordVendorPayment(intent, payload);
          id = saved.id;
        } else if (form === 'expense') {
          const saved = await recordExpense(intent, payload);
          id = saved.id;
        }
        const { CrmRecord } = await import('../../../models/crm-record.model');
        await CrmRecord.create({
          key: `workflow.${form}.${id}`,
          data: { id, form, submittedAt: new Date().toISOString(), ...body },
        });
        return { id, form, submittedAt: new Date().toISOString(), data: body };
      });

      if (!outcome.ok) {
        return res.status(outcome.status).json({ success: false, message: outcome.message });
      }

      return successResponse(
        res,
        outcome.data,
        outcome.replay
          ? `Workflow for ${form} already processed (idempotent replay)`
          : `Workflow for ${form} processed successfully`,
        outcome.replay ? 200 : 201,
      );
    } catch (err) {
      console.error(`[crmWorkflowsRouter] error handling ${form}:`, err);
      return res.status(500).json({
        success: false,
        message: err instanceof Error ? err.message : `Failed to persist ${form}.`,
      });
    }
  }

  let id = `WF-${Date.now().toString().slice(-4)}`;
  try {
    if (payload && typeof payload === 'object') {
      const opId = await handleOperationalWorkflow(form, intent, payload, req.crmActor?.name || 'System');
      if (opId) id = opId;
    }
    const { CrmRecord } = await import('../../../models/crm-record.model');
    await CrmRecord.create({
      key: `workflow.${form}.${id}`,
      data: { id, form, submittedAt: new Date().toISOString(), ...body },
    });
  } catch (err) {
    console.error(`[crmWorkflowsRouter] error handling ${form}:`, err);
  }
  return successResponse(
    res,
    { id, form, submittedAt: new Date().toISOString(), data: body },
    `Workflow for ${form} processed successfully`,
    201,
  );
});

export default crmWorkflowsRouter;