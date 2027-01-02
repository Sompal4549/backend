import { sendEmail } from './email.service';
import { sendWhatsAppMessage } from '../utils/whatsapp';

export type PlannerEmailKey =
  | 'EM01' | 'EM02' | 'EM03' | 'EM04' | 'EM05'
  | 'EM06' | 'EM07' | 'EM08' | 'EM09' | 'EM10';

export type PlannerWaKey =
  | 'WA01' | 'WA02' | 'WA03' | 'WA04' | 'WA05'
  | 'WA06' | 'WA07' | 'WA08';

export type TemplateVars = Record<string, string | number | undefined | null>;

const fill = (tpl: string, vars: TemplateVars): string =>
  tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars[k] ?? ''));

const EMAIL_SIG = `\n\nWarm regards,\nTeam ENSIS\nENSIS Solutions | Panchkarma & Wellness Infrastructure\nAn initiative of Design House India Pvt. Ltd.\ninfo@ensis.in | +91 98102 42841`;

export const EMAIL_TEMPLATES: Record<PlannerEmailKey, { subject: string; body: string }> = {
  EM01: {
    subject: 'Your ENSIS project draft is ready to resume | {{draft_id}}',
    body: 'Dear {{customer_name}},\n\nYour draft for {{project_name}} has been saved as requested.\n\nDraft reference: {{draft_id}}\nTo continue your planning, use this secure link: {{resume_url}}.\n\nThe link may expire for your privacy. Should you require assistance, please contact our team.' + EMAIL_SIG,
  },
  EM02: {
    subject: 'ENSIS consultation request received | {{request_id}}',
    body: 'Dear {{customer_name}},\n\nThank you for choosing ENSIS for your Panchkarma and wellness infrastructure project. We have received your free consultation request for {{project_name}}.\n\nReference: {{request_id}}\n\nOur team will review the information you shared and contact you through your requested channel, where available. This acknowledgement does not confirm an appointment date.' + EMAIL_SIG,
  },
  EM03: {
    subject: 'Your ENSIS Estimate & BOQ request | {{request_id}}',
    body: 'Dear {{customer_name}},\n\nThank you for submitting your requirements through the ENSIS Project Planner.\n\n- Project: {{project_name}}\n- Project type: {{project_type}}\n- Location: {{project_location}}\n- Planned area: {{project_area}}\n- Treatment rooms: {{treatment_rooms}}\n- Setup level: {{setup_tier}}\n- Reference: {{request_id}}\n\nWe will review the selected equipment, room allocations, interiors and project scope before issuing a verified quotation. The draft BOQ is indicative and does not constitute a confirmed price or contractual offer.' + EMAIL_SIG,
  },
  EM04: {
    subject: 'Additional information required for your ENSIS project | {{request_id}}',
    body: 'Dear {{customer_name}},\n\nWe are reviewing the requirements for {{project_name}}.\n\nTo prepare an accurate proposal, we kindly request the following information:\n{{clarification_needed}}\n\nPlease reply to this email or contact {{advisor_name}} at {{advisor_phone}}.' + EMAIL_SIG,
  },
  EM05: {
    subject: 'ENSIS project consultation confirmed | {{request_id}}',
    body: 'Dear {{customer_name}},\n\nYour consultation with the ENSIS team has been confirmed.\n\n- Date and time: {{appointment_datetime}}\n- Advisor: {{advisor_name}}\n- Reference: {{request_id}}\n\nTo reschedule, contact {{advisor_phone}}.' + EMAIL_SIG,
  },
  EM06: {
    subject: 'ENSIS quotation for {{project_name}} | {{request_id}}',
    body: 'Dear {{customer_name}},\n\nWe are pleased to share the verified quotation for your wellness infrastructure project.\n\nQuotation: {{quote_url}}\nValidity: {{quote_valid_until}}\n\nKindly review the scope, product specifications, quantities, applicable taxes, delivery schedule, payment terms and exclusions in the quotation.' + EMAIL_SIG,
  },
  EM07: {
    subject: 'Follow-up on your ENSIS project | {{request_id}}',
    body: 'Dear {{customer_name}},\n\nWe are following up on your project {{project_name}} as discussed. Please let us know if you require clarification regarding equipment, layout or scope of supply.' + EMAIL_SIG,
  },
  EM08: {
    subject: 'New ENSIS Planner lead assigned | {{request_id}}',
    body: 'Dear {{advisor_name}},\n\nA new Project Planner request has been assigned to you.\n- Reference: {{request_id}}\n- Type: {{project_type}}\n- Location: {{project_location}}\n- Source: {{lead_source}}\n\nOpen CRM record: {{crm_record_url}}\n\nENSIS CRM Operations',
  },
  EM09: {
    subject: 'ENSIS Planner integration requires attention | {{request_id}}',
    body: 'Team,\n\nA planner integration event associated with {{request_id}} did not complete successfully. Please review the queue and retry using the original idempotency key.\n\nENSIS Operations',
  },
  EM10: {
    subject: 'ENSIS enquiry closure | {{request_id}}',
    body: 'Dear {{customer_name}},\n\nAs requested, we have closed your project enquiry {{request_id}}. If your plans change in the future, please feel free to contact us.' + EMAIL_SIG,
  },
};

export const WA_TEMPLATES: Record<PlannerWaKey, string> = {
  WA01: 'Hello {{customer_name}},\n\nYour ENSIS Project Planner draft for {{project_name}} has been saved.\nDraft reference: {{draft_id}}\nResume securely: {{resume_url}}\n\nTeam ENSIS',
  WA02: 'Hello {{customer_name}},\n\nThank you for requesting a free consultation with ENSIS regarding {{project_name}}.\nReference: {{request_id}}\nOur team will review your requirements and contact you shortly.\nFor assistance: {{office_contact}}.\n\nTeam ENSIS',
  WA03: 'Hello {{customer_name}},\n\nWe have received your ENSIS Estimate & BOQ request for {{project_name}}.\nReference: {{request_id}}\nProject location: {{project_location}}\nOur team will review your scope before preparing your quotation. Pricing is pending verification.\n\nTeam ENSIS',
  WA04: 'Hello {{customer_name}},\n\nWe are reviewing your ENSIS project, {{project_name}} ({{request_id}}).\nTo proceed, please share: {{clarification_needed}}.\nAdvisor: {{advisor_name}} ({{advisor_phone}}).\n\nTeam ENSIS',
  WA05: 'Hello {{customer_name}},\n\nYour ENSIS project consultation is confirmed for {{appointment_datetime}}.\nReference: {{request_id}}\nAdvisor: {{advisor_name}} ({{advisor_phone}}).\n\nTeam ENSIS',
  WA06: 'Hello {{customer_name}},\n\nThe ENSIS quotation for {{project_name}} ({{request_id}}) is ready.\nQuotation link: {{quote_url}}\nValid until: {{quote_valid_until}}\n\nTeam ENSIS',
  WA07: 'Hello {{customer_name}},\n\nWe are following up on your ENSIS project request {{request_id}} for {{project_name}}. Let us know if you need any assistance.\n\nTeam ENSIS',
  WA08: 'Hello {{customer_name}},\n\nAs requested, we have closed your ENSIS project enquiry {{request_id}}. Reach out anytime for future projects.\n\nTeam ENSIS',
};

export const sendPlannerEmail = async (
  key: PlannerEmailKey,
  to: string,
  vars: TemplateVars
): Promise<void> => {
  const tpl = EMAIL_TEMPLATES[key];
  const subject = fill(tpl.subject, vars);
  const text = fill(tpl.body, vars);
  await sendEmail(to, subject, text);
};

export const sendPlannerWhatsApp = async (
  key: PlannerWaKey,
  phoneE164: string,
  vars: TemplateVars
): Promise<void> => {
  const message = fill(WA_TEMPLATES[key], vars);
  await sendWhatsAppMessage(phoneE164, message);
};

export const notifyPlannerEvent = async (params: {
  emailKey?: PlannerEmailKey;
  waKey?: PlannerWaKey;
  toEmail?: string;
  toPhone?: string;
  vars: TemplateVars;
  internalEmail?: string;
}): Promise<{ emailSent: boolean; waSent: boolean; internalSent: boolean }> => {
  const out = { emailSent: false, waSent: false, internalSent: false };
  const tasks: Array<Promise<void>> = [];

  if (params.emailKey && params.toEmail) {
    tasks.push(
      sendPlannerEmail(params.emailKey, params.toEmail, params.vars)
        .then(() => { out.emailSent = true; })
        .catch((err) => console.error(`[Planner ${params.emailKey}]`, (err as Error).message))
    );
  }
  if (params.waKey && params.toPhone) {
    tasks.push(
      sendPlannerWhatsApp(params.waKey, params.toPhone, params.vars)
        .then(() => { out.waSent = true; })
        .catch((err) => console.error(`[Planner ${params.waKey}]`, (err as Error).message))
    );
  }
  if (params.internalEmail) {
    tasks.push(
      sendPlannerEmail('EM08', params.internalEmail, params.vars)
        .then(() => { out.internalSent = true; })
        .catch((err) => console.error('[Planner EM08]', (err as Error).message))
    );
  }
  await Promise.allSettled(tasks);
  return out;
};
