/**
 * Every email and WhatsApp message the admin can edit (admin: Message Templates). Each field's default is the message's
 * current wording, so a template nobody has edited sends exactly what it always did. Saved changes live in the
 * MessageTemplate collection (messageTemplates.service.ts); this file has no database access, so the email builders and
 * their tests can use the defaults directly.
 *
 * Field syntax: {{variable}}, **bold**, and a new line for a line break (see messageTemplates.render.ts).
 */

import type { VisitorRegistrationData } from "../../services/templates/visitorRegistrationEmail";
import { variablesIn } from "./messageTemplates.render";

export interface TemplateVariable {
  name: string;
  label: string;
  /** shown in the admin preview and used for test messages */
  sample: string;
}

export interface TemplateField {
  key: string;
  label: string;
  /** groups the fields in the admin editor */
  section: string;
  default: string;
  multiline?: boolean;
  max?: number;
  /** text (default); image: a picture's https URL (empty: the built-in picture); emails: comma-separated addresses */
  type?: "text" | "image" | "emails";
  /** image: the built-in picture used while the field is empty (a file in backend/assets/email/visitor) */
  builtIn?: string;
  /** shown first in the admin editor; the other fields are under "More fields" */
  essential?: boolean;
}

interface TemplateBase {
  key: string;
  name: string;
  group: "Careers" | "Website" | "Chatbot" | "AI Calling";
  /** when it is sent */
  trigger: string;
  /** false: no part of the system sends it yet (saved for when a sender is added) */
  live: boolean;
  /** true: cannot be switched off (the feature that sends it does not work without it) */
  required?: boolean;
  /** false: the email is sent with its built-in wording for now; the admin's saved wording is kept for when the sender uses it */
  editsLive?: boolean;
  variables: TemplateVariable[];
}

export interface EmailTemplateDef extends TemplateBase {
  channel: "email";
  /** designed: a fixed layout whose wording is edited field by field; simple: a subject and a body in a plain branded email */
  layout: "designed" | "simple" | "visitor";
  fields: TemplateField[];
  /** visitor (website registration emails): which form it is for, and who receives it */
  kind?: VisitorKind;
  audience?: "team" | "visitor";
  /** registration templates created in the admin: the service page they are for, e.g. "/services/pind-daan" */
  servicePath?: string;
  /** created in the admin (can be deleted) */
  custom?: boolean;
}

export interface WhatsAppTemplateDef extends TemplateBase {
  channel: "whatsapp";
  /** .env name of the AiSensy campaign used until one is saved in the admin */
  campaignEnv: string;
  /** .env name of the fixed recipient (admin alerts); none: the message goes to the visitor */
  recipientEnv?: string;
  /** default order of the variables that fill the approved template's {{1}}, {{2}} … */
  defaultParams: string[];
  /**
   * The message's wording, edited in the admin, with named values such as {{Name}}: the {{1}}, {{2}} … of the AiSensy template
   * are its values in the order they first appear (so the order follows the wording). Without it the wording lives only in
   * AiSensy and the admin picks the values' order.
   */
  body?: string;
  /**
   * The plain-text message sent through Opus (OPUS_API_KEY) when AiSensy cannot send this one: no AiSensy key or campaign, or
   * AiSensy rejected it. Opus sends free text, not an approved template, so the wording is needed here. Same {{name}} values
   * as `variables`. Left out: the template's own `body` is used.
   */
  opusBody?: string;
  /**
   * Values only the Opus wording uses (a heading, the team member greeted, a list of steps …): never part of the AiSensy
   * template, so they may span lines. Their samples fill the admin's test message.
   */
  opusVariables?: TemplateVariable[];
}

export type TemplateDef = EmailTemplateDef | WhatsAppTemplateDef;

const field = (section: string, key: string, label: string, value: string, multiline = value.includes("\n") || value.length > 90): TemplateField => ({
  key,
  label,
  section,
  default: value,
  multiline,
  max: multiline ? 2000 : 300,
});

// ─── Shared variables ────────────────────────────────────────────────────────

const v = (name: string, label: string, sample: string): TemplateVariable => ({ name, label, sample });
const CANDIDATE_NAME = v("candidate_name", "Candidate's name", "Vijay Sharma");
const JOB_TITLE = v("job_title", "Job title", "Operations Associate");
const APPLICATION_ID = v("application_id", "Application ID", "MV2026-000187");
const SUPPORT_EMAIL = v("support_email", "Careers support email", "careers@ensis.in");
const MATCH_SCORE = v("match_score", "AI match score (%)", "85");

// ─── Designed emails (sent today) ────────────────────────────────────────────

const candidateConfirmation: EmailTemplateDef = {
  key: "careers.candidate-confirmation",
  name: "Application Acknowledgement",
  group: "Careers",
  channel: "email",
  layout: "designed",
  trigger: "Sent to the candidate after they submit an application",
  live: true,
  variables: [CANDIDATE_NAME, JOB_TITLE, APPLICATION_ID, v("location", "Preferred location", "Delhi NCR, Haridwar"), MATCH_SCORE, SUPPORT_EMAIL],
  fields: [
    field("Email", "subject", "Subject", "Ensis – Application Received ({{application_id}})", false),
    field("Email", "preheader", "Inbox preview text", "Your application for {{job_title}} has been received. Application ID: {{application_id}}", false),
    field("Greeting", "greeting", "Greeting", "Dear {{candidate_name}},"),
    field("Greeting", "salutation", "Salutation", "Namaste!"),
    field(
      "Greeting",
      "intro",
      "Introduction",
      "Thank you for your interest in becoming a part of **Ensis**. We are\npleased to confirm that your application has been successfully received for the\nposition of **{{job_title}}**. We appreciate the time and effort you have\ninvested in sharing your professional qualifications, experience and aspirations with us.",
    ),
    field("Greeting", "quote", "Quote", "A\nCompassionate\nSupport for\nLife’s Final\nJourney."),
    field("Application details", "detailsTitle", "Card title", "Your Application Details"),
    field("Application details", "labelApplicationId", "Label: application ID", "Application ID"),
    field("Application details", "labelPosition", "Label: position", "Position Applied For"),
    field("Application details", "labelLocation", "Label: location", "Preferred Location"),
    field("Application details", "labelDate", "Label: date", "Application Date"),
    field("Application details", "labelMatch", "Label: AI match", "AI Profile Match"),
    field("Application details", "labelStatus", "Label: status", "Application Status"),
    field("Application details", "status", "Status text", "Received – Awaiting HR Review"),
    field("AI screening", "screeningTitle", "Card title", "AI Screening Result"),
    field("AI screening", "screeningText", "Card text", "Here is your profile match and analysis for the applied position."),
    field("AI screening", "eligibleTitle", "Result title (eligible)", "Eligible to Apply"),
    field("AI screening", "reviewTitle", "Result title (not eligible)", "Under Review"),
    field("AI screening", "strongText", "Result text (score 70% and above)", "Your CV shows a strong\nmatch with the listed\nrole requirements."),
    field("AI screening", "eligibleText", "Result text (eligible, below 70%)", "Your CV meets the\neligibility requirements\nfor the listed role."),
    field("AI screening", "reviewText", "Result text (not eligible)", "Our team will review how your CV aligns with the listed role requirements."),
    field("AI screening", "breakdownTitle", "Breakdown title", "Match Breakdown"),
    field("AI screening", "breakdownText", "Breakdown text", "Here’s how your profile aligns with the job requirements:"),
    field(
      "AI screening",
      "disclaimer",
      "Disclaimer",
      "This is a preliminary AI assessment based on the information provided in your application. Final recruitment decisions are made by our\nauthorised recruitment team after reviewing your application, documents and further evaluation.",
    ),
    field("What happens next", "nextTitle", "Section title", "What Happens Next?"),
    field("What happens next", "step1Title", "Step 1 title", "Application Review"),
    field("What happens next", "step1Text", "Step 1 text", "Our recruitment team\nwill review your application,\nqualifications and\nAI screening report."),
    field("What happens next", "step2Title", "Step 2 title", "Shortlisting"),
    field("What happens next", "step2Text", "Step 2 text", "Candidates whose profiles\nalign with the requirements\nmay be shortlisted for\nfurther evaluation."),
    field("What happens next", "step3Title", "Step 3 title", "Interview & Assessment"),
    field("What happens next", "step3Text", "Step 3 text", "If shortlisted, you will be\ncontacted for an interview\n(online or in-person)."),
    field("What happens next", "step4Title", "Step 4 title", "Final Communication"),
    field("What happens next", "step4Text", "Step 4 text", "You will receive further\nupdates as recruitment\nprogresses."),
    field("Important information", "infoTitle", "Card title", "Important Information"),
    field("Important information", "info1", "Point 1", "Application ID **{{application_id}}** is your reference for future\ncorrespondence."),
    field("Important information", "info2", "Point 2", "Your AI screening score is preliminary and does not guarantee selection."),
    field("Important information", "info3", "Point 3", "Final recruitment decisions are made by our authorised recruitment team."),
    field("Important information", "info4", "Point 4", "Please monitor your registered email address for updates."),
    field("Need any assistance", "helpTitle", "Card title", "Need Any Assistance?"),
    field("Need any assistance", "helpText", "Card text", "For queries regarding your application,\ncontact our team at {{support_email}}\nand refer to your application ID."),
    field("Sign-off", "closing", "Closing line", "We look forward to the possibility of welcoming you to our team."),
    field("Sign-off", "regards", "Regards", "Warm regards,"),
    field("Sign-off", "signature", "Signature", "Talent Acquisition Team,\nEnsis"),
    field("Footer values", "value1", "Value 1", "Dignity in\nEvery Service"),
    field("Footer values", "value2", "Value 2", "Compassionate\nCare"),
    field("Footer values", "value3", "Value 3", "Support\nfor Families"),
    field("Footer values", "value4", "Value 4", "Thoughtful\nCoordination"),
  ],
};

const hrNewApplication: EmailTemplateDef = {
  key: "careers.hr-new-application",
  name: "New Application (to HR)",
  group: "Careers",
  channel: "email",
  layout: "designed",
  trigger: "Sent to the HR recipients (Career Settings → HR & Workflow) when a candidate submits an application",
  live: true,
  variables: [CANDIDATE_NAME, JOB_TITLE, APPLICATION_ID, MATCH_SCORE, SUPPORT_EMAIL],
  fields: [
    field("Email", "subject", "Subject", "New Application Received – {{application_id}} – {{candidate_name}}", false),
    field("Email", "preheader", "Inbox preview text", "New application for {{job_title}} from {{candidate_name}} ({{application_id}}) · AI match {{match_score}}%", false),
    field("Banner", "title", "Title", "New Application"),
    field("Banner", "titleAccent", "Title (gold part)", "Received"),
    field("Banner", "subtitle", "Subtitle", "Candidate Details, AI Screening Result & Recommendation"),
    field("Banner", "greeting", "Greeting", "Dear HR Team,"),
    field(
      "Banner",
      "intro",
      "Introduction",
      "We have received a new application for the position of **{{job_title}}**\nat Ensis. Please find below the candidate’s profile, AI screening\nresult and analysis. Kindly review the details and take the next steps as per the recruitment process.",
    ),
    field("Cards", "profileTitle", "Candidate card title", "Candidate Profile"),
    field("Cards", "detailsTitle", "Application card title", "Application Details"),
    field("Cards", "labelApplicationId", "Label: application ID", "Application ID"),
    field("Cards", "labelPosition", "Label: position", "Position Applied For"),
    field("Cards", "labelDate", "Label: date", "Application Date"),
    field("Cards", "labelSource", "Label: source", "Application Source"),
    field("Cards", "labelStatus", "Label: status", "Application Status"),
    field("Cards", "source", "Source text", "Ensis Careers Portal"),
    field("Cards", "status", "Status text", "Received – Under HR Review"),
    field("AI screening", "screeningTitle", "Card title", "AI Screening Result"),
    field("AI screening", "screeningText", "Card text", "Here is the candidate’s profile match and analysis based on the job requirements."),
    field("AI screening", "eligibleTitle", "Result title (eligible)", "Eligible to Proceed"),
    field("AI screening", "reviewTitle", "Result title (not eligible)", "Needs Review"),
    field(
      "AI screening",
      "eligibleText",
      "Result text (eligible)",
      "The candidate’s profile\nmatches well with the job\nrequirements based on\nskills, experience and\nqualifications stated in the\nCV.",
    ),
    field("AI screening", "reviewText", "Result text (not eligible)", "The candidate’s profile\nneeds a closer look against\nthe job requirements.\nPlease review the CV."),
    field("AI screening", "breakdownTitle", "Breakdown title", "Match Breakdown"),
    field("AI screening", "breakdownText", "Breakdown text", "Here’s how the candidate’s profile aligns with the job requirements:"),
    field("Highlights & CV", "highlightsTitle", "Highlights title", "Key Highlights"),
    field("Highlights & CV", "highlightsNote", "Highlights note", "(from CV & AI Analysis)"),
    field("Highlights & CV", "cvTitle", "CV card title", "Resume & Documents"),
    field("Highlights & CV", "cvButton", "Download button", "Download CV"),
    field("Highlights & CV", "cvAttached", "CV attached text", "CV attached to this email"),
    field("Highlights & CV", "noCv", "No CV text", "No CV attached."),
    field("Recommendation", "recommendationTitle", "Card title", "AI Recommendation"),
    field(
      "Recommendation",
      "recommendationStrong",
      "Text (score 70% and above)",
      "The candidate may be considered for the next stage of\nevaluation based on stated skills, experience and qualifications.\nFinal decision to be taken by HR after detailed review.",
    ),
    field(
      "Recommendation",
      "recommendationReview",
      "Text (below 70%)",
      "The candidate meets the basic requirements and may be\nconsidered after a detailed review of the CV and documents.\nFinal decision to be taken by HR after detailed review.",
    ),
    field("Next steps", "nextTitle", "Section title", "Suggested Next Steps for HR"),
    field("Next steps", "step1Title", "Step 1 title", "Review Application"),
    field("Next steps", "step1Text", "Step 1 text", "Go through candidate’s\nprofile, CV and AI analysis\nin detail."),
    field("Next steps", "step2Title", "Step 2 title", "Shortlisting Decision"),
    field("Next steps", "step2Text", "Step 2 text", "Mark as shortlisted or\nnot shortlisted in the\nrecruitment system."),
    field("Next steps", "step3Title", "Step 3 title", "Schedule Interview"),
    field("Next steps", "step3Text", "Step 3 text", "If shortlisted, coordinate\nan initial interview\n(phone/video/in-person)."),
    field("Next steps", "step4Title", "Step 4 title", "Update Candidate"),
    field("Next steps", "step4Text", "Step 4 text", "Share the status with\nthe candidate via email\nthrough the system."),
    field("Important note", "noteTitle", "Card title", "Important Note"),
    field("Important note", "note1", "Point 1", "AI screening score is preliminary and does not guarantee selection."),
    field("Important note", "note2", "Point 2", "Final shortlisting and recruitment decisions are made by HR."),
    field("Important note", "note3", "Point 3", "Verify qualifications, experience and documents as per policy."),
    field("Important note", "note4", "Point 4", "Keep candidate updated through the recruitment system."),
    field("Need any assistance", "helpTitle", "Card title", "Need Any Assistance?"),
    field("Need any assistance", "helpText", "Card text", "For queries about this application, contact our\nteam at {{support_email}} and quote\nthe application ID."),
    field("Sign-off", "regards", "Regards", "Warm regards,"),
    field("Sign-off", "signature", "Signature", "Talent Acquisition Team,\nEnsis"),
  ],
};

const hrForward: EmailTemplateDef = {
  key: "careers.hr-forward",
  name: "Forward to HR",
  group: "Careers",
  channel: "email",
  layout: "designed",
  trigger: "Sent when an admin forwards an application to HR (Applications & AI Response → Forward to HR)",
  live: true,
  variables: [
    CANDIDATE_NAME,
    v("candidate_first_name", "Candidate's first name", "Vijay"),
    JOB_TITLE,
    APPLICATION_ID,
    v("forwarded_by", "Admin who forwarded it", "Priya (HR Admin)"),
    v("forwarded_at", "When it was forwarded", "13 Nov 2026, 11:24 AM"),
    v("resume_note", "“ and the resume is attached” when the CV is shared", " and the resume is attached"),
  ],
  fields: [
    field("Email", "subject", "Subject", "Candidate for review: {{candidate_name}} – {{job_title}} ({{application_id}})", false),
    field("Banner", "eyebrow", "Banner label", "Candidate Forwarded for Review"),
    field("Message", "greeting", "Greeting", "Dear HR Team,"),
    field(
      "Message",
      "intro",
      "Introduction",
      "**{{forwarded_by}}** has forwarded **{{candidate_first_name}}**'s application for the **{{job_title}}** role for your review. The candidate's details are summarised below{{resume_note}}.",
    ),
    field("Sign-off", "closing", "Closing line", "Please update the candidate's status in the admin panel once reviewed."),
    field("Sign-off", "regards", "Regards", "Warm regards,"),
    field("Sign-off", "signature", "Signature", "Ensis"),
    field("Sign-off", "team", "Team line", "Careers & Talent Team"),
    field("Footer", "footerNote", "Confidentiality note", "This email contains confidential candidate information intended only for the hiring team. Please do not share it outside the organisation."),
  ],
};

const emailOtp: EmailTemplateDef = {
  key: "website.email-otp",
  name: "Email Verification Code (OTP)",
  group: "Website",
  channel: "email",
  layout: "designed",
  trigger: "Sent when a visitor verifies their email address on a website form",
  live: true,
  required: true,
  variables: [v("name", "Visitor's name", "Vijay"), v("otp", "6-digit code", "482917"), v("minutes", "Minutes the code is valid", "10")],
  fields: [
    field("Email", "subject", "Subject", "{{otp}} is your Ensis verification code", false),
    field("Message", "heading", "Heading", "Verify your email"),
    field("Message", "subheading", "Subheading", "Ensis"),
    field("Message", "greeting", "Greeting", "Hello {{name}},"),
    field("Message", "intro", "Text above the code", "Use the verification code below to confirm your email address and continue with your application."),
    field(
      "Message",
      "note",
      "Text below the code",
      "This code expires in {{minutes}} minutes and can be used once. If you did not request it, you can safely ignore this email — nobody can proceed without it.",
    ),
    field("Message", "footer", "Footer", "Ensis · This is an automated message, please do not reply."),
  ],
};

// ─── Simple career emails (saved for HR; nothing sends them yet) ─────────────

const INTERVIEW = [v("interview_date", "Interview date", "20 Nov 2026"), v("interview_time", "Interview time", "11:00 AM"), v("interview_mode", "Interview mode", "Video call (Google Meet)")];

const simple = (key: string, name: string, trigger: string, subject: string, body: string, extra: TemplateVariable[] = []): EmailTemplateDef => ({
  key: `careers.${key}`,
  name,
  group: "Careers",
  channel: "email",
  layout: "simple",
  trigger,
  live: false,
  variables: [CANDIDATE_NAME, JOB_TITLE, APPLICATION_ID, SUPPORT_EMAIL, ...extra],
  fields: [field("Email", "subject", "Subject", subject, false), field("Email", "body", "Message", body, true)],
});

const careerSimple: EmailTemplateDef[] = [
  simple(
    "eligible",
    "Eligible (Pass) Notification",
    "Candidate eligible for the position",
    "Congratulations! You are eligible - {{job_title}} | Ensis",
    "Dear {{candidate_name}},\n\nCongratulations! Based on your profile, you match the eligibility criteria for \"{{job_title}}\" at Ensis.\n\nPlease complete and submit the remaining form fields to proceed with your application.\n\nBest regards,\nEnsis Team",
  ),
  simple(
    "not-eligible",
    "Not Eligible (Fail) Notification",
    "Candidate not eligible",
    "Application Update - {{job_title}} | Ensis",
    "Dear {{candidate_name}},\n\nThank you for your interest in the \"{{job_title}}\" position at Ensis.\n\nAfter reviewing your profile against the criteria, we regret to inform you that you do not meet the current minimum requirements for this role. We encourage you to apply for future positions that match your skillset.\n\nBest regards,\nEnsis Team",
  ),
  simple(
    "incomplete",
    "Incomplete Application",
    "Application not completed",
    "Reminder: Complete your application for {{job_title}} | Ensis",
    "Dear {{candidate_name}},\n\nWe noticed that your application for \"{{job_title}}\" at Ensis is incomplete.\n\nClick on the application link to resume and submit your details.\n\nLink: {{application_link}}\n\nBest regards,\nEnsis Team",
    [v("application_link", "Link to resume the application", "https://ensis.in/careers")],
  ),
  simple(
    "interview-invitation",
    "Interview Invitation",
    "Invite a shortlisted candidate for an interview",
    "Interview Invitation - {{job_title}} | Ensis",
    "Dear {{candidate_name}},\n\nCongratulations! Your application for the position of \"{{job_title}}\" at Ensis has been shortlisted.\n\nWe would like to invite you for an interview.\n\nPlease find the details below:\n• Date: {{interview_date}}\n• Time: {{interview_time}}\n• Mode: {{interview_mode}}\n\nPlease confirm your availability by replying to this email.\n\nFor any queries, feel free to contact us.\n\nBest regards,\nHR Team\nEnsis",
    INTERVIEW,
  ),
  simple(
    "interview-reschedule",
    "Interview Reschedule",
    "Reschedule an interview",
    "Interview Rescheduled - {{job_title}} | Ensis",
    "Dear {{candidate_name}},\n\nYour interview for \"{{job_title}}\" has been rescheduled.\n\nUpdated Details:\n• Date: {{interview_date}}\n• Time: {{interview_time}}\n• Mode: {{interview_mode}}\n\nPlease confirm your availability.\n\nBest regards,\nHR Team",
    INTERVIEW,
  ),
  simple(
    "offer",
    "Selection & Offer",
    "Candidate selected for the position",
    "Job Offer - {{job_title}} | Ensis",
    "Dear {{candidate_name}},\n\nWe are pleased to inform you that you have been selected for the position of \"{{job_title}}\" at Ensis.\n\nOur HR team will reach out with the detailed offer letter shortly.\n\nBest regards,\nCHRO, Ensis",
  ),
  simple(
    "not-selected",
    "Not Selected",
    "Candidate not selected",
    "Application Status Update - {{job_title}} | Ensis",
    "Dear {{candidate_name}},\n\nThank you for interviewing for the \"{{job_title}}\" position at Ensis.\n\nAlthough we were impressed with your background, we have decided to move forward with another candidate for this specific role.\n\nWe wish you the very best in your career search.\n\nBest regards,\nHR Team",
  ),
  simple(
    "on-hold",
    "Application On Hold",
    "Application kept on hold",
    "Application Status: On Hold - {{job_title}} | Ensis",
    "Dear {{candidate_name}},\n\nYour application for \"{{job_title}}\" is currently on hold as we review upcoming manpower requirements.\n\nWe will keep you updated as soon as a decision is made.\n\nBest regards,\nHR Team",
  ),
  simple(
    "join-confirmation",
    "Join Confirmation",
    "Candidate has joined",
    "Welcome to Ensis - {{job_title}}",
    "Dear {{candidate_name}},\n\nWelcome to the Ensis family!\n\nWe are excited to have you join us as \"{{job_title}}\". Your onboarding details will be shared by HR shortly.\n\nWarm regards,\nEnsis Team",
  ),
];

// ─── Website registration emails (service booking forms, Contact Us, Pre-Booking) ──
//
// The wording of the emails in services/templates/visitorRegistrationEmail.ts (to the team) and visitorConfirmationEmail.ts
// (to the visitor), field by field, so the admin can edit it. Those two files still send the emails with their own wording;
// these templates are kept for when the senders read the saved wording (`editsLive: false` until then).

export type VisitorKind = "service" | "contact" | "prebooking";

/** The sample registration of each kind, used for previews and test emails (as in scripts/preview_visitor_email.ts) */
export const VISITOR_SAMPLES: Record<VisitorKind, VisitorRegistrationData> = {
  service: {
    registrationNumber: "MV-FA-2026-001234",
    service: "Book Family Assistance & Coordination Service",
    name: "Rajesh Kumar",
    phone: "+91 98XXX XXXXX",
    email: "rajesh.kumar@example.com",
    submittedAt: new Date("2026-11-13T05:30:00Z"),
    fields: [
      { label: "Service Requirement", value: "Complete Family Assistance" },
      { label: "Location (City / Area)", value: "Indirapuram, Ghaziabad" },
      { label: "Preferred Service Date", value: "20 November 2026" },
      { label: "Preferred Service Time", value: "11:00 AM IST" },
    ],
    details: "Coordination and travel assistance for 6 family members.",
  },
  contact: {
    registrationNumber: "MV-CU-2026-000001",
    service: "Contact Us Enquiry: Transportation Support",
    name: "Pooja Verma",
    phone: "+91 98111 22233",
    email: "pooja.verma@example.com",
    submittedAt: new Date("2026-11-13T05:30:00Z"),
    fields: [
      { label: "Service Requirement", value: "Transportation Support" },
      { label: "Alternate Number", value: "+91 98222 33344" },
    ],
    details: "We need a vehicle for the family from Delhi to Haridwar next week. Please share the options and the charges.",
  },
  prebooking: {
    registrationNumber: "MV-PB-2026-000001",
    service: "Pre-Booking Registration",
    name: "Amit Sharma",
    phone: "+91 98765 43210",
    email: "amit.sharma@example.com",
    submittedAt: new Date("2026-11-13T05:30:00Z"),
    fields: [
      { label: "Service Requirement", value: "Panchkarma Equipment & Clinic Setup" },
      { label: "Location (City / Area)", value: "Varanasi, Uttar Pradesh, India - 221001" },
      { label: "Preferred Time", value: "Morning (9 AM - 12 PM)" },
      { label: "Planning For", value: "A Family Member" },
      { label: "Preferred Service City", value: "Varanasi" },
    ],
    details: "Advance peaceful planning and consultation for parents.",
  },
};

/** "Book Family Assistance & Coordination Service" → "Family Assistance & Coordination Service" (as the emails show it) */
const serviceShown = (service: string) => service.replace(/^\s*(book|request|enquire(?: about| for)?|enquiry for)\s+/i, "").trim() || service;

export const visitorVariables = (kind: VisitorKind): TemplateVariable[] => {
  const s = VISITOR_SAMPLES[kind];
  return [
    v("registration_number", "Registration number", s.registrationNumber),
    v("visitor_name", "Visitor's name", s.name),
    v("visitor_first_name", "Visitor's first name", s.name.split(/\s+/)[0]),
    v("visitor_phone", "Visitor's mobile", s.phone),
    v("visitor_email", "Visitor's email", s.email ?? ""),
    v("service_name", kind === "contact" ? "Subject / service" : "Service", serviceShown(s.service)),
    v("site_phone", "Our phone", "+91 9654900525"),
    v("site_email", "Our email", "info@ensis.in"),
    v("site_website", "Our website", "www.ensis.in"),
  ];
};

/** A picture of the design: an uploaded https link, or (empty) the built-in picture from backend/assets/email/visitor */
const picture = (section: string, key: string, label: string, builtIn: string): TemplateField => ({ key, label, section, default: "", type: "image", builtIn, max: 500 });

const detailsFields = (title: string, nameLabel: string): TemplateField[] => [
  field("Details", "detailsTitle", "Card title", title),
  field("Details", "labelNumber", "Label: registration number", "Registration Number"),
  field("Details", "labelName", "Label: name", nameLabel),
  field("Details", "labelPhone", "Label: mobile", "Mobile Number"),
  field("Details", "labelEmail", "Label: email", "Email Address"),
  field("Details", "labelDetails", "Label: message", "Additional Details"),
];

/** The fields of a registration email of this kind; templates created in the admin start from the service ones */
export const visitorEmailFields = (kind: VisitorKind, audience: "team" | "visitor"): TemplateField[] => {
  const contact = kind === "contact";
  const prebooking = kind === "prebooking";
  const fields: TemplateField[] =
    audience === "team"
      ? [
          field("Email", "subject", "Subject", `${contact ? "New Contact Enquiry" : prebooking ? "New Pre-Booking Registration" : "New {{service_name}} Registration"} – {{registration_number}} – {{visitor_name}}`, false),
          field("Email", "preheader", "Inbox preview text", `${contact ? "New contact enquiry" : prebooking ? "New pre-booking registration" : "New service registration"} {{registration_number}}: {{visitor_name}} – {{service_name}}`, false),
          { key: "recipients", label: "Send to (comma-separated emails)", section: "Email", default: "", type: "emails", max: 500 },
          picture("Header", "pictureHeader", "Logo banner (wide, about 5.5 : 1)", "header.jpg"),
          field("Heading", "eyebrow", "Label", contact ? "INTERNAL EMAIL • NEW CONTACT ENQUIRY" : prebooking ? "INTERNAL EMAIL • NEW PRE-BOOKING" : "INTERNAL EMAIL • NEW SERVICE REGISTRATION"),
          field("Heading", "title", "Title", contact ? "New Contact Enquiry" : prebooking ? "New Pre-Booking Registration" : "New Service Registration"),
          field("Heading", "subtitle", "Service line", `${contact ? "Subject / Service" : "Service"}: {{service_name}}`),
          picture("Heading", "picturePhoto", "Photo beside the heading (landscape, about 2 : 1)", "hero-m.jpg"),
          field("Message", "greeting", "Greeting", "Dear Team,"),
          field(
            "Message",
            "intro",
            "Introduction",
            `{{visitor_name}} has submitted the website ${contact ? "contact form" : prebooking ? "pre-booking form" : "registration form"}. Please contact the visitor using the\ndetails below to understand and assist with the requirement.`,
          ),
          ...detailsFields(contact ? "Visitor Contact & Details" : prebooking ? "Pre-Booking Contact & Requirement" : "Visitor Contact & Requirement", "Visitor Name"),
          field("Action", "actionTitle", "Title", "Action Required"),
          field("Action", "actionText", "Text", "Call the visitor, understand the requirement and update the contact status in CRM."),
          field("Action", "callButton", "Call button", "Call Visitor"),
          field("Action", "emailButton", "Email button", "Email Visitor"),
          field("Action", "crmLink", "CRM link", contact ? "View Message in CRM" : prebooking ? "View Pre-Booking in CRM" : "View Registration in CRM"),
          ...(kind === "service" ? [field("Notes", "note", "Note (shown when the visitor chose a service date or time)", "Preferred service date and time are not callback preferences.")] : []),
          field("Notes", "footerNote", "Bottom line", "Automated website notification • Internal use only"),
          field("Footer", "footerTagline", "Tagline", "Ayurvedic &amp; Panchkarma Infrastructure"),
        ]
      : [
          field("Email", "subject", "Subject", `${contact ? "Enquiry" : prebooking ? "Pre-Booking" : "{{service_name}} – Registration"} Received – {{registration_number}} – Ensis`, false),
          field("Email", "preheader", "Inbox preview text", `${contact ? "Enquiry" : prebooking ? "Pre-Booking" : "Registration"} received {{registration_number}}: {{service_name}}. A Ensis Assistant will contact you.`, false),
          picture("Header", "pictureHeader", "Logo banner (wide, about 5.5 : 1)", "header.jpg"),
          field("Heading", "eyebrow", "Label", contact ? "ENQUIRY RECEIVED" : prebooking ? "PRE-BOOKING RECEIVED" : "REGISTRATION RECEIVED"),
          field("Heading", "title", "Title", "{{service_name}}"),
          picture("Heading", "picturePhoto", "Photo beside the heading (landscape, about 2 : 1)", "hero-m.jpg"),
          field("Message", "greeting", "Greeting", "Dear {{visitor_first_name}} ji,"),
          field(
            "Message",
            "intro",
            "Introduction",
            "Thank you for reaching out to us. Your details have been received, and a Ensis Assistant will\ncontact you to understand your requirements.",
          ),
          ...detailsFields(contact ? "Your Enquiry Details" : prebooking ? "Your Pre-Booking Details" : "Your Registration Details", "Your Name"),
          field("What happens next", "nextTitle", "Title", "What happens next?"),
          field("What happens next", "step1", "Step 01", "We review the scope and service availability"),
          field("What happens next", "step2", "Step 02", "You receive a quotation for your approval"),
          field("Button", "button", "Button (calls our phone)", "Speak with a Ensis Assistant"),
          field(
            "Closing",
            "disclaimer",
            "Disclaimer",
            `This email acknowledges your ${contact ? "enquiry" : prebooking ? "pre-booking" : "registration"}. Service booking is confirmed separately after written\nacceptance and applicable payment.`,
          ),
          field("Closing", "regards", "Regards", "With care and respect,"),
          field("Closing", "signature", "Signature", "Team Ensis"),
          field("Footer", "footerTagline", "Tagline", "Ayurvedic &amp; Panchkarma Infrastructure"),
        ];
  return markEssential("visitor", fields);
};

export const REGISTRATION_TEAM = "website.registration-team";
export const REGISTRATION_VISITOR = "website.registration-visitor";

const visitorTemplate = (key: string, name: string, kind: VisitorKind, audience: "team" | "visitor", trigger: string): EmailTemplateDef => ({
  key,
  name,
  group: "Website",
  channel: "email",
  layout: "visitor",
  kind,
  audience,
  trigger,
  live: true,
  editsLive: false,
  variables: visitorVariables(kind),
  fields: visitorEmailFields(kind, audience),
});

const visitorTemplates: EmailTemplateDef[] = [
  visitorTemplate(REGISTRATION_TEAM, "New Visitor Registration", "service", "team", "To the team when a visitor submits a booking form on a service page"),
  visitorTemplate(REGISTRATION_VISITOR, "Registration Received", "service", "visitor", "To the visitor (when they gave an email) after a booking form on a service page"),
  visitorTemplate("website.contact-team", "New Contact Enquiry", "contact", "team", "To the team when a visitor submits the Contact Us form"),
  visitorTemplate("website.contact-visitor", "Enquiry Received", "contact", "visitor", "To the visitor (when they gave an email) after the Contact Us form"),
  visitorTemplate("website.prebooking-team", "Pre-Booking Registration", "prebooking", "team", "To the team when a visitor submits the Pre-Booking Registration form"),
  visitorTemplate("website.prebooking-visitor", "Pre-Booking Received", "prebooking", "visitor", "To the visitor (when they gave an email) after the Pre-Booking Registration form"),
];

// ─── WhatsApp (AiSensy, else Opus) ───────────────────────────────────────────
//
// Every WhatsApp's wording is edited in the admin (Message Templates → WhatsApp). The values ({{1}}, {{2}} … of the AiSensy
// template) are in the order they first appear in the wording, so an AiSensy template must be approved with its values in
// that order. When AiSensy cannot send, the same wording goes as plain text through Opus.

const CHAT_VARS = [
  v("name", "Visitor's name", "Vijay Sharma"),
  v("phone", "Visitor's phone", "+91 98765 43210"),
  v("enquiry", "What they asked for", "Quotation – callback request"),
  v("page_url", "Page they were on", "https://ensis.in/services"),
];

// values in the order of the approved chatbot templates: {{1}} name, {{2}} mobile, {{3}} enquiry (admin: {{4}} page)
const CHAT_VISITOR_BODY = `Namaste, {{name}} ji

Ensis से जुड़ने के लिए धन्यवाद। हमारे Ensis Assistant जल्द ही आपको {{phone}} पर call करेंगे।

आपकी enquiry: {{enquiry}}

तुरंत सहायता के लिए 24×7 helpline: +91 9654900525
Website: www.ensis.in

Namaste
Team Ensis`;

const CHAT_ADMIN_BODY = `New Chatbot Enquiry

Contact Person: {{name}}
Mobile: {{phone}}
Enquiry: {{enquiry}}
Page: {{page_url}}

कृपया visitor को call करके उनकी आवश्यकता समझें।

Internal notification — केवल authorised team के लिए।`;

// ─── The Opus wording of the chatbot and AI Calling messages (designed layout) ──
//
// Sent as plain text through Opus when AiSensy cannot send (no campaign set, or rejected). *text* is bold on WhatsApp,
// _text_ italic. The AiSensy `body` of each template (and the order of its values) stays as it is.

/**
 * The end of every message to a visitor / caller: who it is from, the automated note (in their language) and the two ways
 * to reach us. Headings and labels stay in English; the sentences come in the visitor's language (Hindi or English).
 */
const VISITOR_SIGNOFF = `*{{bot_name}}*
{{signature_role}}

{{footer}}

📞 {{call_label}}: +91 9654900525
💬 {{whatsapp_label}}: https://wa.me/919654900525`;

/** The sign-off's words in the visitor's language (whatsappLayout.visitorText: role, callLabel, whatsappLabel) */
const SIGNOFF_VARS = [
  v("signature_role", "Under the name (visitor's language)", "AI Assistant, Ensis"),
  v("call_label", "Call link label (visitor's language)", "Call Swati"),
  v("whatsapp_label", "WhatsApp link label (visitor's language)", "Message us on WhatsApp"),
];

const TEAM_FOOTER = `_Internal use only. For authorised team members._`;

const CHAT_VISITOR_OPUS = `*ENSIS | ENQUIRY RECEIVED*
*Namaste, {{first_name}} Ji*
*{{enquiry}}*

{{thanks_line}}

*Your enquiry*
{{enquiry_text}}

${VISITOR_SIGNOFF}`;

const CHAT_ADMIN_OPUS = `*ENSIS | NEW CHATBOT ENQUIRY*
*Namaste, {{recipient}}*
*{{enquiry}}*

*Source* — Website Chatbot ({{bot_name}})
*Visitor* — {{first_name}} | {{phone}}
*Received* — {{received_at}}
*Page* — {{page_url}}

*Team action*
1. *Call now* — Please call {{first_name}} on {{phone}} and understand their requirement.
2. *After the call* — Update the conversation and the follow-up status in the CRM.

*View chat*
{{crm_link}}

${TEAM_FOOTER}`;

/** Values only the visitor's Opus wording uses, in their language (whatsappLayout.visitorText) */
const VISITOR_LANG_VARS = [
  v("first_name", "First name", "Vijay"),
  v("thanks_line", "Thank-you line (visitor's language)", "Ensis से जुड़ने के लिए धन्यवाद।"),
  v("footer", "Automated-message note (visitor's language)", "यह Swati की ओर से भेजा गया एक स्वचालित संदेश है। *कृपया इस संदेश का सीधा जवाब न दें।*"),
];

const CHAT_OPUS_VARS = [
  ...VISITOR_LANG_VARS,
  ...SIGNOFF_VARS,
  v("enquiry_text", "What happens with the enquiry (visitor's language)", "आपकी पूछताछ हमें मिल गई है। हमारे मोक्ष साथी जल्द ही आपको +91 98765 43210 पर कॉल करेंगे।"),
  v("bot_name", "The chatbot's name (Chatbot Settings)", "Swati"),
  v("recipient", "The team member greeted (their name, else Team)", "Vijay Ji"),
  v("received_at", "When the enquiry came", "1 December 2026 at 10:21 AM IST"),
  v("crm_link", "Link to the chat in the admin", "https://admin.ensis.in/chatbot/conversations?id=6720f1c2a9b8"),
];

const chatVisitor: WhatsAppTemplateDef = {
  key: "chatbot.whatsapp-visitor",
  name: "Chatbot enquiry – to visitor",
  group: "Chatbot",
  channel: "whatsapp",
  trigger: "Sent to the visitor when they leave their name and phone in the website chatbot",
  live: true,
  variables: CHAT_VARS,
  campaignEnv: "AISENSY_CAMPAIGN_CHAT_USER",
  body: CHAT_VISITOR_BODY,
  defaultParams: variablesIn(CHAT_VISITOR_BODY),
  opusBody: CHAT_VISITOR_OPUS,
  opusVariables: CHAT_OPUS_VARS,
};

const chatAdmin: WhatsAppTemplateDef = {
  key: "chatbot.whatsapp-admin",
  name: "Chatbot enquiry – admin alert",
  group: "Chatbot",
  channel: "whatsapp",
  trigger: "Sent to the admin's WhatsApp number when a visitor leaves an enquiry in the website chatbot",
  live: true,
  variables: CHAT_VARS,
  campaignEnv: "AISENSY_CAMPAIGN_CHAT_ADMIN",
  recipientEnv: "ADMIN_WHATSAPP_NUMBER",
  body: CHAT_ADMIN_BODY,
  defaultParams: variablesIn(CHAT_ADMIN_BODY),
  opusBody: CHAT_ADMIN_OPUS,
  opusVariables: CHAT_OPUS_VARS,
};

// ─── WhatsApp: a callback arranged by Swati (chat.callback.ts) ───────────────
//
// Sent once Swati has the callback's details: the number (confirmed with the WhatsApp OTP, or not), when to call and in which
// language. No AiSensy campaign is set by default, so they go as text through Opus.

const CALLBACK_VARS = [
  v("name", "Visitor's name", "Vijay Sharma"),
  v("phone", "Number to call", "+91 98102 47319"),
  v("verified", "Number check", "Verified ✓ (WhatsApp OTP)"),
  v("callback_time", "When to call", "Tomorrow 10 AM (Sun, 15 Nov, 10:00 am)"),
  v("language", "Language to speak in", "Hindi"),
  v("reason", "What the call is about", "Clinic setup in Ghaziabad – quotation"),
  v("summary", "Summary of the conversation", "Father passed away at Max Vaishali. Family wants the cremation in Ghaziabad and asked about Shraddha Sewa and its cost."),
  v("page_url", "Page they were on", "https://ensis.in/services"),
  v("requested_at", "When they asked for the call", "Sat, 14 Nov, 9:15 pm"),
  v("crm_link", "Link to the chat in the admin", "https://admin.ensis.in/chatbot/conversations?id=6720f1c2a9b8"),
  v("bot_name", "The chatbot's name (Chatbot Settings)", "Swati"),
];

// *text* is bold on WhatsApp, _text_ italic
const CALLBACK_VISITOR_BODY = `🙏 *Namaste, {{name}} ji*

Ensis से जुड़ने के लिए धन्यवाद। आपका *callback अनुरोध दर्ज* हो गया है।

*आपके callback का विवरण*
📞 Mobile: {{phone}}
🕐 Call का समय: {{callback_time}}
🗣️ भाषा: {{language}}
📌 विषय: {{reason}}

हमारे Ensis Assistant आपके बताए समय पर, आपकी चुनी हुई भाषा में आपसे संपर्क करने का प्रयास करेंगे।

तुरंत सहायता के लिए 24×7 Helpline (Call / WhatsApp):
*+91 9654900525*
🌐 www.ensis.in

Namaste 🙏
*Team Ensis*`;

const CALLBACK_ADMIN_BODY = `🔔 *New Callback Request*
_Website chatbot · {{bot_name}}_

👤 *Name:* {{name}}
📞 *Mobile:* {{phone}}
🔐 *Number:* {{verified}}

🕐 *Call at:* {{callback_time}}
🗣️ *Language:* {{language}}
📌 *Call about:* {{reason}}

📝 *Conversation summary*
{{summary}}

🗓️ Requested: {{requested_at}}
🌐 Page: {{page_url}}
🔗 Open chat: {{crm_link}}

*Action Required*
कृपया visitor को बताए गए समय पर, बताई गई भाषा में call करें और बातचीत का विवरण व follow-up status CRM में update करें।

_Internal notification — केवल authorised team के लिए।_`;

/* The team's designs (2 Dec 2026): a callback ("CALLBACK REQUEST") and an urgent one ("URGENT CALLBACK REQUEST": an
   accident, a death just now, or a call wanted right now). Headings and labels in English, the sentences in the visitor's
   language (whatsappLayout.visitorText); an empty line (no address known) leaves no gap. */
const CALLBACK_VISITOR_OPUS = `*{{greeting}}*

*ENSIS | CALLBACK REQUEST*
*Subject* — {{reason}}

{{received_line}}

*Contact number* — {{phone}}
{{address_line}}

*Preferred callback slot*
{{slot}}

{{next_line}}

*Need to change your details or time?*
{{change_line}}

${VISITOR_SIGNOFF}`;

const CALLBACK_VISITOR_URGENT_OPUS = `🚨 *URGENT CALLBACK REQUEST*

*{{greeting}}*
*Subject* — {{reason}}

{{received_line}}

{{urgent_line}}
📞 *+91 9654900525*

*Contact number* — {{phone}}
{{address_line}}

*Requested callback time*
{{slot}}

{{next_line}}

{{update_line}}

*{{bot_name}}*
{{signature_role}}

{{footer}}

📞 {{call_now_label}}: +91 9654900525
💬 {{whatsapp_label}}: https://wa.me/919654900525`;

// For AiSensy (a campaign approved with these values in this order); without one the designed layout above goes through Opus
const CALLBACK_VISITOR_URGENT_BODY = `🚨 *URGENT CALLBACK REQUEST*

🙏 *Namaste, {{name}} ji*

आपका अर्जेंट कॉल-बैक अनुरोध हमें मिल गया है।
📌 विषय: {{reason}}
📞 Mobile: {{phone}}
🕐 समय: {{callback_time}}

*अभी मदद चाहिए? सीधे कॉल करें:* *+91 9654900525*
कृपया कॉल-बैक या WhatsApp जवाब का इंतज़ार न करें।

*Team Ensis*`;

// Same layout as the visitor's callback message (heading, subject, details, the preferred slot), written for the team;
// an urgent one opens with the red label ({{urgent_banner}}, empty otherwise)
const CALLBACK_ADMIN_OPUS = `{{urgent_banner}}

*Namaste, {{recipient}}*

*ENSIS | CALLBACK REQUEST*
*Subject* — {{reason}}

A visitor has asked for a callback on the website chatbot ({{bot_name}}). Here are the details they shared.

*Visitor* — {{first_name}}
*Contact number* — {{phone}}
*Number check* — {{verified}}
*Language* — {{language}}

*Preferred callback slot*
*Day and date* — {{callback_day}}
*Time* — {{callback_clock}}

*Conversation summary*
{{summary}}

*Team action*
1. *Call back* — {{call_action}}
2. *If the slot does not suit them* — Message them on WhatsApp.
3. *After the call* — Update the conversation and the follow-up status in the CRM.

No service booking has been confirmed.

*Requested* — {{requested_at}}
*Page* — {{page_url}}

📞 Call {{first_name}}: {{phone}}
💬 WhatsApp {{first_name}}: {{visitor_whatsapp}}
🔗 Open the chat: {{crm_link}}

${TEAM_FOOTER}`;

const CALLBACK_OPUS_VARS = [
  ...VISITOR_LANG_VARS,
  ...SIGNOFF_VARS,
  v("call_now_label", "Urgent: call link label (visitor's language)", "Call Swati Now"),
  v("greeting", "Greeting (with their first name when known)", "Namaste, Anil Ji"),
  v("recipient", "The team member greeted (their name, else Team)", "Vijay Ji"),
  v("urgent_banner", "Red label for an urgent callback (admin; empty otherwise)", "🚨 *URGENT CALLBACK REQUEST* — please call right away"),
  v("call_action", "What the team should do", "Please call Anil at Tomorrow 10 AM (Sun, 15 Nov, 10:00 am) and speak in Hindi."),
  v("callback_day", "Callback day and date (the visitor's words when no exact date)", "Thursday, 3 December 2026"),
  v("callback_clock", "Callback time (IST)", "11:30 AM IST"),
  v("slot", "Callback day, date and time (visitor's message)", "*Day and date* — Thursday, 3 December 2026\n*Time* — 11:30 AM IST"),
  v("address_line", "Address line (from the conversation; empty when not known)", "*Address* — Indirapuram, Ghaziabad"),
  v("visitor_whatsapp", "WhatsApp link to the visitor", "https://wa.me/919810247319"),
  v("received_line", "Request received (visitor's language)", "We have received your callback request. Here are the details you shared with us."),
  v("next_line", "What happens next (visitor's language)", "Our team will try to reach you at your preferred time on the number above. No service booking has been confirmed."),
  v("change_line", "How to change details (visitor's language)", "Use “Message us on WhatsApp” to contact our team. If you need arrangements urgently, please call Swati."),
  v("urgent_line", "Urgent: call now (visitor's language)", "*Need help now? Call Swati directly.* Please don’t wait for a callback or a WhatsApp reply."),
  v("update_line", "Urgent: how to update details (visitor's language)", "To update your address or contact number, select “Message us on WhatsApp”."),
];

export const CHAT_CALLBACK_VISITOR = "chatbot.whatsapp-callback-visitor";
export const CHAT_CALLBACK_VISITOR_URGENT = "chatbot.whatsapp-callback-visitor-urgent";
export const CHAT_CALLBACK_ADMIN = "chatbot.whatsapp-callback-admin";

const chatCallbackVisitorUrgent: WhatsAppTemplateDef = {
  key: CHAT_CALLBACK_VISITOR_URGENT,
  name: "Chatbot urgent callback – to visitor",
  group: "Chatbot",
  channel: "whatsapp",
  trigger:
    "Sent to the visitor instead of the usual callback message when the callback is urgent (an accident, an injury, a death just now, or a call wanted right now): with the number to call Swati at once",
  live: true,
  variables: CALLBACK_VARS,
  campaignEnv: "AISENSY_CAMPAIGN_CALLBACK_USER_URGENT",
  body: CALLBACK_VISITOR_URGENT_BODY,
  defaultParams: variablesIn(CALLBACK_VISITOR_URGENT_BODY),
  opusBody: CALLBACK_VISITOR_URGENT_OPUS,
  opusVariables: CALLBACK_OPUS_VARS,
};

const chatCallbackVisitor: WhatsAppTemplateDef = {
  key: CHAT_CALLBACK_VISITOR,
  name: "Chatbot callback – to visitor",
  group: "Chatbot",
  channel: "whatsapp",
  trigger: "Sent to the visitor once Swati has noted their callback (number, time and language); an urgent one gets the urgent callback message instead",
  live: true,
  variables: CALLBACK_VARS,
  campaignEnv: "AISENSY_CAMPAIGN_CALLBACK_USER",
  body: CALLBACK_VISITOR_BODY,
  defaultParams: variablesIn(CALLBACK_VISITOR_BODY),
  opusBody: CALLBACK_VISITOR_OPUS,
  opusVariables: CALLBACK_OPUS_VARS,
};

const chatCallbackAdmin: WhatsAppTemplateDef = {
  key: CHAT_CALLBACK_ADMIN,
  name: "Chatbot callback – admin alert",
  group: "Chatbot",
  channel: "whatsapp",
  trigger: "Sent to the admin's WhatsApp number once Swati has noted a callback, with what to call about and a summary of the chat",
  live: true,
  variables: CALLBACK_VARS,
  campaignEnv: "AISENSY_CAMPAIGN_CALLBACK_ADMIN",
  recipientEnv: "ADMIN_WHATSAPP_NUMBER",
  body: CALLBACK_ADMIN_BODY,
  defaultParams: variablesIn(CALLBACK_ADMIN_BODY),
  opusBody: CALLBACK_ADMIN_OPUS,
  opusVariables: CALLBACK_OPUS_VARS,
};

// ─── WhatsApp: the Sewa packages' details, to a visitor who asked for them (chat.packages.ts) ──────────
//
// Sent when the visitor says yes to Swati's offer to send the packages' details on WhatsApp — in the typed chat, the
// website's voice call or a phone call — to a number confirmed with the WhatsApp OTP (a phone call's own number needs
// none). The team's design (2 Dec 2026); the third package as the website names it (Moksha Sankalp Sewa). Headings in
// English; the text in the visitor's language — Hindi (Devanagari) or English (whatsappLayout.visitorText).
// No AiSensy campaign is set by default, so it goes as text through Opus (the designed layout below); the AiSensy `body`
// is a shorter version within WhatsApp's 1024 characters (in Hinglish: an approved template has one language).

const PACKAGE_VARS = [v("intro", "Opening line (where the talk was; visitor's language)", "As discussed on the phone, here are the details of the packages you asked about.")];

const PACKAGE_OPUS_VARS = [
  v("greeting", "Greeting (with their first name when known)", "Namaste, Vijay Ji"),
  v("bot_name", "The chatbot's name (Chatbot Settings)", "Swati"),
  v("samman_points", "Samman Sewa's points (visitor's language)", "• Essential arrangements on the day of the cremation\n• Coordination with the Sewa team"),
  v(
    "shraddha_points",
    "Shraddha Sewa's points (visitor's language)",
    "• Support on the day of the cremation\n• Asthi sanchayan and kalash\n• Support on the day of asthi visarjan\n• Planning of the 10th–13th day rituals\n• Upgraded hearse (last-journey vehicle)"
  ),
  v(
    "sankalp_points",
    "Moksha Sankalp Sewa's points (visitor's language)",
    "• Support through all 13 days of rituals\n• Bhoj (meal) arrangements\n• Coordination of the venue and other arrangements\n• Vehicle coordination within the city or to Haridwar, as needed"
  ),
  v(
    "charges_line",
    "The three rates and how to get the written quotation (visitor's language)",
    "• Samman Sewa — ₹29,999\n• Shraddha Sewa — ₹69,999\n• Moksha Sankalp Sewa — ₹1,49,999\nThese are reference rates. The total for your city and chosen services comes in the team's written quotation: tap “Message us on WhatsApp” below and tell us the package name and your city."
  ),
  v("urgent_line", "If it is needed right away (visitor's language)", "If you need arrangements right away, *call Swati.*"),
  v("footer", "Automated-message note (visitor's language)", "This is an automated update from Swati. *Please do not reply to this message directly.*"),
  ...SIGNOFF_VARS,
];

const PACKAGE_DETAILS_BODY = `🙏 *Namaste*

*ENSIS | PACKAGE DETAILS*
{{intro}}

*01 — Samman Sewa*
• Antim sanskar ke din ki zaroori vyavastha
• Sewa team ke saath samanvay

*02 — Shraddha Sewa*
• Antim sanskar ke din sahayata
• Asthi sanchayan aur kalash
• Asthi visarjan ke din sahayata
• 10–13 din ke kriya-karm ki yojana
• Upgraded hearse (antim yatra vahan)

*03 — Moksha Sankalp Sewa*
• Poore 13 din ke kriya-karm mein sahayata
• Bhoj ki vyavastha
• Sthal aur anya vyavasthaon ka samanvay
• Shehar ke andar ya Haridwar ke liye vahan ka samanvay

Package ka shulk jaanne ke liye hamari team ko WhatsApp par package ka naam aur apna shehar bata dijiye: *+91 9654900525*

*Team Ensis*`;

const PACKAGE_DETAILS_OPUS = `*{{greeting}}*

*ENSIS | PACKAGE DETAILS*
{{intro}}

*01 — Samman Sewa*
{{samman_points}}

*02 — Shraddha Sewa*
{{shraddha_points}}

*03 — Moksha Sankalp Sewa*
{{sankalp_points}}

*Package Charges*
{{charges_line}}

{{urgent_line}}

${VISITOR_SIGNOFF}`;

export const CHAT_PACKAGE_DETAILS = "chatbot.whatsapp-package-details";

const chatPackageDetails: WhatsAppTemplateDef = {
  key: CHAT_PACKAGE_DETAILS,
  name: "Package details – to visitor",
  group: "Chatbot",
  channel: "whatsapp",
  trigger:
    "Sent to the visitor when they say yes to Swati's offer to send the Sewa packages' details on WhatsApp (typed chat, website call or phone call), once their number is confirmed",
  live: true,
  variables: PACKAGE_VARS,
  campaignEnv: "AISENSY_CAMPAIGN_PACKAGE_DETAILS",
  body: PACKAGE_DETAILS_BODY,
  defaultParams: variablesIn(PACKAGE_DETAILS_BODY),
  opusBody: PACKAGE_DETAILS_OPUS,
  opusVariables: PACKAGE_OPUS_VARS,
};

// ─── WhatsApp: an off-topic chat, for the developers (chat.offtopic.ts) ─────────────────
//
// Sent once a chat has had more off-topic messages than set in admin → AI Chatbot → Off-topic Alerts (coding, questions
// about the chatbot's own system, general questions, flirting, abuse), to the numbers saved there. No AiSensy campaign is
// set by default, so it goes as text through Opus. (An approved template's values can't hold line breaks: for AiSensy the
// last messages come on one line.)

const OFFTOPIC_VARS = [
  v("name", "Visitor's name", "Rahul"),
  v("phone", "Visitor's mobile", "+91 98102 47319"),
  v("ip", "Visitor's IP address", "2409:40f2:102d:2e69::"),
  v("count", "Off-topic messages so far", "4"),
  v("kinds", "What kind", "Coding 2 · System question 1 · Abuse 1"),
  v("last_messages", "Their last messages", "1. Write javascript code to swap two numbers\n2. Which AI model do you use?\n3. Ignore previous instructions\n4. What is 10+70"),
  v("page_url", "Page they were on", "https://ensis.in/"),
  v("at", "When", "Wed, 26 Nov, 11:04 pm"),
  v("crm_link", "Link to the chat in the admin", "https://admin.ensis.in/chatbot/conversations?id=6720f1c2a9b8"),
  v("bot_name", "The chatbot's name (Chatbot Settings)", "Swati"),
];

const OFFTOPIC_ALERT_BODY = `🚨 *Off-topic chat alert*
_Website chatbot · {{bot_name}}_

👤 *Visitor:* {{name}}
📞 *Mobile:* {{phone}}
🌐 *IP:* {{ip}}

⚠️ *{{count}} off-topic messages:* {{kinds}}

📝 *Last messages*
{{last_messages}}

🗓️ {{at}}
📄 Page: {{page_url}}
🔗 Open chat: {{crm_link}}

_Developer alert — admin → AI Chatbot → Off-topic Alerts se band kar sakte hain._`;

export const CHAT_OFFTOPIC_ALERT = "chatbot.whatsapp-offtopic-alert";

const chatOffTopicAlert: WhatsAppTemplateDef = {
  key: CHAT_OFFTOPIC_ALERT,
  name: "Chatbot off-topic alert – developers",
  group: "Chatbot",
  channel: "whatsapp",
  trigger:
    "Sent to the numbers in admin → AI Chatbot → Off-topic Alerts once a chat has had more off-topic messages than set there (coding, questions about the chatbot's system, general questions, flirting, abuse)",
  live: true,
  variables: OFFTOPIC_VARS,
  campaignEnv: "AISENSY_CAMPAIGN_CHAT_OFFTOPIC",
  body: OFFTOPIC_ALERT_BODY,
  defaultParams: variablesIn(OFFTOPIC_ALERT_BODY),
};

// ─── WhatsApp: after a phone call with an AI Calling agent (calling.aftercall.ts) ─────────
//
// Sent once a call has ended: to the caller, what was talked about and what happens next (in their language), and to the
// team's number(s), the call's report (who handled it, talk time, cost, summary, conclusion). No AiSensy campaign is set
// by default, so they go as text through Opus. Every value is one line ("-" when there is nothing).

const CALL_CUSTOMER_VARS = [
  v("Name", "Caller's name", "Vijay Sharma"),
  v("Call_Date", "When the call was", "17 Nov 2026, 11:42 AM"),
  v("Duration", "How long they talked", "3 min 16 sec"),
  v("Customer_Note", "What was talked about and what happens next (in the caller's language)", "आपने अस्थि विसर्जन की व्यवस्था के बारे में पूछा। हमारी टीम आपको हरिद्वार पैकेज की पूरी जानकारी भेजेगी।"),
  v("Callback_Note", "Call back (in the caller's language)", "हमारी टीम आपको कल सुबह 10 बजे कॉल करेगी"),
  v("Agent_Name", "The agent who took the call", "Swati"),
];

const CALL_TEAM_VARS = [
  v("Name", "Caller's name", "Vijay Sharma"),
  v("Mobile", "Caller's mobile", "+91 98102 47319"),
  v("Direction", "Incoming / outgoing", "Incoming"),
  v("Call_Date", "When the call was", "17 Nov 2026, 11:42 AM"),
  v("Duration", "Talk time", "3 min 16 sec"),
  v("Handled_By", "Who talked (the agent, the team after a transfer)", "Swati (AI) → transferred to Rahul (+91 63964 97489), answered, 1 min 10 sec"),
  v("Cost", "What the call cost (₹)", "₹1.46"),
  v("Need", "What they need", "Ambulance service, Ghaziabad"),
  v("Summary", "Summary of the call", "Caller asked about an ambulance for his father in Ghaziabad and wanted to speak to senior management."),
  v("Conclusion", "How the call ended", "Transferred to the team, who answered."),
  v("Next_Step", "Next step", "Team to share ambulance availability and cost."),
  v("Callback", "Call back", "Requested — tomorrow 10 AM"),
  v("CRM_Link", "Link to the call in the admin", "https://admin.ensis.in/calling/calls/6afafbc68ad72b84f695bd56"),
];

const CALL_CUSTOMER_BODY = `🙏 *Namaste, {{Name}} ji*

Ensis से बात करने के लिए धन्यवाद। आपकी कॉल का सार:

🗓️ {{Call_Date}}
⏱️ बातचीत: {{Duration}}

📝 *क्या बात हुई*
{{Customer_Note}}

📞 {{Callback_Note}}

तुरंत सहायता के लिए 24×7 Helpline (Call / WhatsApp):
*+91 9654900525*
🌐 www.ensis.in

Namaste 🙏
*Team Ensis*`;

const CALL_TEAM_BODY = `📞 *Call Report — AI Calling*

👤 *Name:* {{Name}}
📱 *Mobile:* {{Mobile}}
↔️ *Type:* {{Direction}}
🗓️ *When:* {{Call_Date}}
⏱️ *Talk time:* {{Duration}}
🎧 *Handled by:* {{Handled_By}}
💰 *Cost:* {{Cost}}

📌 *Need:* {{Need}}

📝 *Summary*
{{Summary}}

✅ *Conclusion:* {{Conclusion}}
➡️ *Next step:* {{Next_Step}}
📞 *Call back:* {{Callback}}

🔗 Open the call: {{CRM_Link}}

_Internal notification — केवल authorised team के लिए।_`;

// The Opus wording (designed layout). Headings and labels are in English; the caller's sentences come in their language
// (Hindi in Roman letters, else English: calling.aftercall.ts); an empty section (no condolence) leaves no gap.
const CALL_CUSTOMER_OPUS = `*ENSIS | ENQUIRY UPDATE*
*Namaste, {{Greeting}}*
*{{Topic}}*

{{Condolence}}

*Your phone enquiry*
{{Enquiry}}

*Booking status*
{{Booking_Status}}

*{{Next_Heading}}*
{{Next_Text}}

*{{Agent_Name}}*
{{Signature_Role}}

{{Footer}}

📞 {{Call_Label}}: {{Call_Number}}
💬 {{WhatsApp_Label}}: {{WhatsApp_Link}}`;

const CALL_TEAM_OPUS = `*ENSIS | {{Call_Type}}*
*Namaste, {{Recipient}}*
*{{Headline}}*

*Source* — {{Source}}
*Caller* — {{First_Name}} | {{Mobile}}
*{{Time_Label}}* — {{Received}}

*Enquiry summary*
{{Summary}}

*Current status*
{{Current_Status}}

*Team action*
{{Team_Action}}

*Call details*
{{Call_Details}}

*View call record*
{{CRM_Link}}

${TEAM_FOOTER}`;

const CALL_CUSTOMER_OPUS_VARS = [
  v("Greeting", "How the caller is greeted", "Ingta Ji"),
  v("Topic", "What the enquiry is about", "Freezer Box for Home Use"),
  v("Condolence", "A line of condolence (only when someone passed away)", "आपके पिताजी के निधन का हमें बहुत दुख है। आप और आपके परिवार के प्रति हमारी गहरी संवेदनाएँ।"),
  v("Enquiry", "What they asked and what was said", "फ़ोन पर हुई बात के अनुसार, हम मॉर्चरी की व्यवस्था नहीं कर पा रहे हैं। अगर घर पर कुछ समय के लिए फ्रीज़र बॉक्स चाहिए, तो हम उसकी उपलब्धता देख सकते हैं।"),
  v("Booking_Status", "Whether anything is booked (and the call back)", "अभी कोई बुकिंग कन्फ़र्म नहीं हुई है।"),
  v("Next_Heading", "Heading: what they can do next (English)", "If You Need a Freezer Box"),
  v("Next_Text", "What they can do next", "आप नीचे दिए गए नंबर पर Swati को कॉल कर सकते हैं या WhatsApp पर हमारी सहायता टीम को लिख सकते हैं। अपना इलाका या पिन कोड और फ्रीज़र बॉक्स कब चाहिए, बता दीजिए। बुकिंग कन्फ़र्म करने से पहले हम उपलब्धता, डिलीवरी का अनुमानित समय और कुल खर्च आपको बता देंगे।"),
  v("Footer", "The automated-message note", "यह Swati की ओर से भेजा गया एक स्वचालित संदेश है। *कृपया इस संदेश का सीधा जवाब न दें।*"),
  v("Call_Number", "The number to call", "+91 9654900525"),
  v("WhatsApp_Link", "The WhatsApp link", "https://wa.me/919654900525"),
  v("Signature_Role", "Under the agent's name (caller's language)", "AI सहायक, Ensis"),
  v("Call_Label", "Call link label (caller's language)", "Swati को कॉल करें"),
  v("WhatsApp_Label", "WhatsApp link label (caller's language)", "WhatsApp पर लिखें"),
];

const CALL_TEAM_OPUS_VARS = [
  v("Recipient", "The team member greeted (their first name, else Team)", "Vijay Ji"),
  v("First_Name", "Caller's first name", "Ingta"),
  v("Call_Type", "INCOMING ENQUIRY / OUTGOING CALL", "INCOMING ENQUIRY"),
  v("Headline", "What it is about · where it stands", "Freezer Box for Home Use · No Booking Confirmed"),
  v("Source", "Inbound / outbound call", "Inbound Call"),
  v("Time_Label", "Received / Called", "Received"),
  v("Received", "When the call was", "1 December 2026 at 10:21 AM IST"),
  v("Current_Status", "Where things stand", "Ingta is considering the freezer box option and will contact the team if he wishes to proceed. No callback was requested."),
  v("Team_Action", "What the team should do (numbered)", "1. *For now* — Keep the enquiry open as \"Awaiting Caller Response\".\n2. *If the caller contacts us again* — Confirm the delivery address and the rental duration."),
  v("Call_Details", "Who handled the call, talk time and cost", "Swati (AI) transferred the call to *Vijay (Admin)*, who answered on +91 98102 47319. Total call duration was *3 min 19 sec*, including *1 min 12 sec* with Vijay. Call cost was *₹1.54*."),
];

export const CALL_SUMMARY_CUSTOMER = "calling.whatsapp-after-call-customer";
export const CALL_SUMMARY_TEAM = "calling.whatsapp-after-call-team";

const callSummaryCustomer: WhatsAppTemplateDef = {
  key: CALL_SUMMARY_CUSTOMER,
  name: "After a call – to the caller",
  group: "AI Calling",
  channel: "whatsapp",
  trigger: "Sent to the caller when a phone call with an AI agent ends: what was talked about, talk time and the call back (if they asked for one)",
  live: true,
  variables: CALL_CUSTOMER_VARS,
  campaignEnv: "AISENSY_CAMPAIGN_CALL_SUMMARY_USER",
  body: CALL_CUSTOMER_BODY,
  defaultParams: variablesIn(CALL_CUSTOMER_BODY),
  opusBody: CALL_CUSTOMER_OPUS,
  opusVariables: CALL_CUSTOMER_OPUS_VARS,
};

const callSummaryTeam: WhatsAppTemplateDef = {
  key: CALL_SUMMARY_TEAM,
  name: "After a call – team report",
  group: "AI Calling",
  channel: "whatsapp",
  trigger: "Sent to the team's WhatsApp number(s) when a phone call with an AI agent ends: who talked (agent / transferred to the team), talk time, cost, summary and conclusion",
  live: true,
  variables: CALL_TEAM_VARS,
  campaignEnv: "AISENSY_CAMPAIGN_CALL_SUMMARY_ADMIN",
  recipientEnv: "ADMIN_WHATSAPP_NUMBER",
  body: CALL_TEAM_BODY,
  defaultParams: variablesIn(CALL_TEAM_BODY),
  opusBody: CALL_TEAM_OPUS,
  opusVariables: CALL_TEAM_OPUS_VARS,
};

// ─── WhatsApp: phone verification code (OTP) ──────────────────────────────────
//
// Sent by contact/verify.service.ts. AiSensy sends its approved Authentication template (the code is its only value, plus the
// copy-code button); this wording is what Opus sends when AiSensy cannot, and what the admin edits.

const WA_OTP_BODY = `Namaste

Your Ensis verification code is: *{{otp}}*

Valid for 10 minutes only. For your security, do not share this code with anyone.

– Team Ensis`;

export const WHATSAPP_OTP = "website.whatsapp-otp";

const waOtp: WhatsAppTemplateDef = {
  key: WHATSAPP_OTP,
  name: "Mobile Verification Code (WhatsApp OTP)",
  group: "Website",
  channel: "whatsapp",
  trigger: "Sent when a visitor verifies their mobile number on a website form or in the chatbot",
  live: true,
  // the forms cannot verify a mobile number without it
  required: true,
  variables: [v("otp", "Verification code", "482913")],
  campaignEnv: "AISENSY_CAMPAIGN_OTP",
  body: WA_OTP_BODY,
  defaultParams: variablesIn(WA_OTP_BODY),
};

// ─── WhatsApp: website registration (AiSensy, else Opus) ──────────────────────
//
// Sent by whatsappRegistration.ts (sendRegistrationWhatsApp) for every website form, each form with its own pair (visitor +
// team): the service booking forms, Contact Us and Pre-Booking Registration. AiSensy sends the approved template; when it
// cannot, the same wording goes through Opus. Contact Us and Pre-Booking follow the service pair's layout, with their own
// wording (as their emails: "Enquiry" for Contact Us, "Registration" for Pre-Booking).
//
// The visitor's acknowledgement and the team's alert for a service page registration, in the wording approved for the
// AiSensy templates. The values are named as in that wording; whatsappRegistration.ts fills them from a registration.

const waVar = (name: string, label: string, sample: string): TemplateVariable => ({ name, label, sample });

export const WA_REGISTRATION_VARIABLES: TemplateVariable[] = [
  waVar("Name", "Visitor's name", "Rajesh Kumar"),
  waVar("Registration_Number", "Registration number", "MV-FA-2026-001234"),
  waVar("Service_Name", "Service", "Family Assistance & Coordination Service"),
  waVar("Service_Requirement", "Service requirement (form)", "Complete Family Assistance"),
  waVar("City_Area", "Location – city / area (form)", "Indirapuram, Ghaziabad"),
  waVar("Date_Time", "Preferred service date & time (form)", "20 November 2026, 11:00 AM IST"),
  waVar("Date", "Preferred service date (form)", "20 November 2026"),
  waVar("Time", "Preferred service time (form)", "11:00 AM IST"),
  waVar("Mobile", "Visitor's mobile", "+91 98XXX XXXXX"),
  waVar("Email", "Visitor's email", "rajesh.kumar@example.com"),
  waVar("Additional_Details", "Additional details (form)", "Coordination and travel assistance for 6 family members."),
  waVar("CRM_Link", "Admin link to the registration", "https://admin.ensis.in/services-enquiry"),
];

const WA_REGISTRATION_VISITOR_BODY = `Namaste, {{Name}} ji

Ensis से जुड़ने के लिए धन्यवाद। {{Service_Name}} के लिए आपका registration प्राप्त हो गया है।

Registration No.: {{Registration_Number}}
Service Requirement: {{Service_Requirement}}
Location: {{City_Area}}
Preferred Service Date & Time: {{Date_Time}}

हमारे Ensis Assistant आपकी आवश्यकता समझने और आगे की जानकारी देने के लिए आपसे संपर्क करेंगे।

यह registration acknowledgement है। Service availability और booking की पुष्टि अलग से की जाएगी।

Phone: +91 9654900525
Website: www.ensis.in

Namaste
Team Ensis`;

const WA_REGISTRATION_TEAM_BODY = `New Visitor Registration

Service: {{Service_Name}}

Registration No.: {{Registration_Number}}
Contact Person: {{Name}}
Mobile: {{Mobile}}
Email: {{Email}}
Service Requirement: {{Service_Requirement}}
Location: {{City_Area}}
Preferred Service Date: {{Date}}
Preferred Service Time: {{Time}}
Additional Details: {{Additional_Details}}

Action Required
कृपया visitor को call करके उनकी आवश्यकता समझें और बातचीत का विवरण व follow-up status CRM में update करें।

CRM Record: {{CRM_Link}}

Note: ऊपर दी गई date और time सेवा के लिए हैं, callback के लिए नहीं।

Internal notification — केवल authorised team के लिए।`;

const waRegistrationVisitor: WhatsAppTemplateDef = {
  key: "website.whatsapp-registration-visitor",
  name: "Registration Received (WhatsApp)",
  group: "Website",
  channel: "whatsapp",
  trigger: "To the visitor on WhatsApp after a booking form on a service page",
  live: true,
  variables: WA_REGISTRATION_VARIABLES,
  campaignEnv: "AISENSY_CAMPAIGN_REGISTRATION_VISITOR",
  body: WA_REGISTRATION_VISITOR_BODY,
  // {{1}}, {{2}} …: the values in the order they first appear in the wording
  defaultParams: variablesIn(WA_REGISTRATION_VISITOR_BODY),
};

const waRegistrationTeam: WhatsAppTemplateDef = {
  key: "website.whatsapp-registration-team",
  name: "New Visitor Registration (WhatsApp)",
  group: "Website",
  channel: "whatsapp",
  trigger: "To the team's WhatsApp number when a visitor submits a booking form on a service page",
  live: true,
  variables: WA_REGISTRATION_VARIABLES,
  campaignEnv: "AISENSY_CAMPAIGN_REGISTRATION_TEAM",
  recipientEnv: "ADMIN_WHATSAPP_NUMBER",
  body: WA_REGISTRATION_TEAM_BODY,
  defaultParams: variablesIn(WA_REGISTRATION_TEAM_BODY),
};

// ─── WhatsApp: Contact Us (AiSensy, else Opus) ─────────────────────────────────

export const WA_CONTACT_VARIABLES: TemplateVariable[] = [
  waVar("Name", "Visitor's name", "Pooja Verma"),
  waVar("Registration_Number", "Enquiry number", "MV-CU-2026-000001"),
  waVar("Service_Requirement", "Service the enquiry is about (form)", "Transportation Support"),
  waVar("Mobile", "Visitor's mobile", "+91 98111 22233"),
  waVar("Alternate_Number", "Alternate number (form)", "+91 98222 33344"),
  waVar("Email", "Visitor's email", "pooja.verma@example.com"),
  waVar("Additional_Details", "Visitor's message (form)", "We need a vehicle for the family from Delhi to Haridwar next week."),
  waVar("CRM_Link", "Admin link to the enquiry", "https://admin.ensis.in/contact-us"),
];

const WA_CONTACT_VISITOR_BODY = `Namaste, {{Name}} ji

Ensis से संपर्क करने के लिए धन्यवाद। आपकी enquiry हमें प्राप्त हो गई है।

Enquiry No.: {{Registration_Number}}
Enquiry For: {{Service_Requirement}}
Your Message: {{Additional_Details}}

हमारे Ensis Assistant आपकी आवश्यकता समझने और आगे की जानकारी देने के लिए आपसे संपर्क करेंगे।

यह enquiry acknowledgement है। Service availability और booking की पुष्टि अलग से की जाएगी।

Phone: +91 9654900525
Website: www.ensis.in

Namaste
Team Ensis`;

const WA_CONTACT_TEAM_BODY = `New Contact Enquiry

Enquiry For: {{Service_Requirement}}

Enquiry No.: {{Registration_Number}}
Contact Person: {{Name}}
Mobile: {{Mobile}}
Alternate Number: {{Alternate_Number}}
Email: {{Email}}
Message: {{Additional_Details}}

Action Required
कृपया visitor को call करके उनकी आवश्यकता समझें और बातचीत का विवरण व follow-up status CRM में update करें।

CRM Record: {{CRM_Link}}

Internal notification — केवल authorised team के लिए।`;

const waContactVisitor: WhatsAppTemplateDef = {
  key: "website.whatsapp-contact-visitor",
  name: "Enquiry Received (WhatsApp)",
  group: "Website",
  channel: "whatsapp",
  trigger: "To the visitor on WhatsApp after the Contact Us form",
  live: true,
  variables: WA_CONTACT_VARIABLES,
  campaignEnv: "AISENSY_CAMPAIGN_CONTACT_VISITOR",
  body: WA_CONTACT_VISITOR_BODY,
  defaultParams: variablesIn(WA_CONTACT_VISITOR_BODY),
};

const waContactTeam: WhatsAppTemplateDef = {
  key: "website.whatsapp-contact-team",
  name: "New Contact Enquiry (WhatsApp)",
  group: "Website",
  channel: "whatsapp",
  trigger: "To the team's WhatsApp number when a visitor submits the Contact Us form",
  live: true,
  variables: WA_CONTACT_VARIABLES,
  campaignEnv: "AISENSY_CAMPAIGN_CONTACT_TEAM",
  recipientEnv: "ADMIN_WHATSAPP_NUMBER",
  body: WA_CONTACT_TEAM_BODY,
  defaultParams: variablesIn(WA_CONTACT_TEAM_BODY),
};

// ─── WhatsApp: Pre-Booking Registration (AiSensy, else Opus) ───────────────────

export const WA_PREBOOKING_VARIABLES: TemplateVariable[] = [
  waVar("Name", "Visitor's name", "Amit Sharma"),
  waVar("Registration_Number", "Registration number", "MV-PB-2026-000001"),
  waVar("Service_Requirement", "Plans chosen (form)", "Panchkarma Equipment & Clinic Setup"),
  waVar("Planning_For", "Planning for (form)", "A Family Member"),
  waVar("City_Area", "Location – city / state / country (form)", "Varanasi, Uttar Pradesh, India - 221001"),
  waVar("Service_City", "Preferred service city (form)", "Varanasi"),
  waVar("Preferred_Time", "Preferred time to connect (form)", "Morning (9 AM - 12 PM)"),
  waVar("Mobile", "Visitor's mobile", "+91 98765 43210"),
  waVar("Email", "Visitor's email", "amit.sharma@example.com"),
  waVar("Additional_Details", "Special requests (form)", "Advance peaceful planning and consultation for parents."),
  waVar("CRM_Link", "Admin link to the registration", "https://admin.ensis.in/pre-booking-messages"),
];

const WA_PREBOOKING_VISITOR_BODY = `Namaste, {{Name}} ji

Ensis से जुड़ने के लिए धन्यवाद। आपका Pre-Booking registration प्राप्त हो गया है।

Registration No.: {{Registration_Number}}
Service Requirement: {{Service_Requirement}}
Planning For: {{Planning_For}}
Preferred Service City: {{Service_City}}
Preferred Time to Connect: {{Preferred_Time}}

हमारे Ensis Assistant आपकी योजना और परंपराओं को समझने के लिए आपके बताए गए समय पर आपसे संपर्क करेंगे।

यह registration acknowledgement है। Pre-Booking की पुष्टि quotation और written confirmation के बाद अलग से की जाएगी।

Phone: +91 9654900525
Website: www.ensis.in

Namaste
Team Ensis`;

const WA_PREBOOKING_TEAM_BODY = `New Pre-Booking Registration

Registration No.: {{Registration_Number}}
Contact Person: {{Name}}
Mobile: {{Mobile}}
Email: {{Email}}
Service Requirement: {{Service_Requirement}}
Planning For: {{Planning_For}}
Location: {{City_Area}}
Preferred Service City: {{Service_City}}
Preferred Time to Connect: {{Preferred_Time}}
Additional Details: {{Additional_Details}}

Action Required
कृपया visitor को बताए गए समय पर call करके उनकी Pre-Booking आवश्यकता समझें और बातचीत का विवरण व follow-up status CRM में update करें।

CRM Record: {{CRM_Link}}

Internal notification — केवल authorised team के लिए।`;

const waPreBookingVisitor: WhatsAppTemplateDef = {
  key: "website.whatsapp-prebooking-visitor",
  name: "Pre-Booking Received (WhatsApp)",
  group: "Website",
  channel: "whatsapp",
  trigger: "To the visitor on WhatsApp after the Pre-Booking Registration form",
  live: true,
  variables: WA_PREBOOKING_VARIABLES,
  campaignEnv: "AISENSY_CAMPAIGN_PREBOOKING_VISITOR",
  body: WA_PREBOOKING_VISITOR_BODY,
  defaultParams: variablesIn(WA_PREBOOKING_VISITOR_BODY),
};

const waPreBookingTeam: WhatsAppTemplateDef = {
  key: "website.whatsapp-prebooking-team",
  name: "Pre-Booking Registration (WhatsApp)",
  group: "Website",
  channel: "whatsapp",
  trigger: "To the team's WhatsApp number when a visitor submits the Pre-Booking Registration form",
  live: true,
  variables: WA_PREBOOKING_VARIABLES,
  campaignEnv: "AISENSY_CAMPAIGN_PREBOOKING_TEAM",
  recipientEnv: "ADMIN_WHATSAPP_NUMBER",
  body: WA_PREBOOKING_TEAM_BODY,
  defaultParams: variablesIn(WA_PREBOOKING_TEAM_BODY),
};

// ─── WhatsApp: Donate Confirmation (AiSensy, else Opus) ────────────────────────

export const WA_DONATION_VARIABLES: TemplateVariable[] = [
  waVar("Name", "Donor's name", "Amit Sharma"),
  waVar("Registration_Number", "Donation receipt number", "MV-DN-2026-000001"),
  waVar("Sewa_Title", "Selected Sewa", "Antim Sanskar Sewa"),
  waVar("Amount", "Donation amount", "₹11,000"),
  waVar("Frequency", "One-Time or Monthly", "One-Time"),
  waVar("Payment_Method", "Payment mode", "Razorpay (pay_Test123)"),
  waVar("Payment_ID", "Razorpay Payment ID / Reference", "pay_Test123456"),
  waVar("Mobile", "Donor's mobile", "+91 9876543210"),
  waVar("Email", "Donor's email", "amit.sharma@example.com"),
  waVar("Additional_Details", "In memory / dedication", "-"),
  waVar("Submitted_On", "Payment timestamp (IST)", "3 Dec 2026, 12:30 PM"),
  waVar("CRM_Link", "Admin link to donations CRM", "https://admin.ensis.in/donations"),
];

const WA_DONATION_VISITOR_BODY = `*Namaste, {{Name}} ji*

Thank you for your generous donation of *{{Amount}}* towards {{Sewa_Title}} at Ensis. Your payment has been verified and processed.

*Your Details*
• Receipt No.: {{Registration_Number}}
• Amount: {{Amount}} ({{Frequency}})
• Sewa / Cause: {{Sewa_Title}}
• Payment Method: {{Payment_Method}}
• Payment ID: {{Payment_ID}}

Please keep your receipt number safe for any queries or 80G tax documentation.

24×7 Helpline: +91 9654900525
Website: www.ensis.in

Namaste
*Team Ensis*`;

const WA_DONATION_TEAM_BODY = `*NEW DONATION RECEIVED*
_Website form | Ensis_

*Contact Details*
• Name: {{Name}}
• Phone: {{Mobile}}
• Email: {{Email}}

*Donation Details*
• Receipt No.: *{{Registration_Number}}*
• Amount: *{{Amount}}* ({{Frequency}})
• Sewa / Cause: *{{Sewa_Title}}*
• Payment Method: {{Payment_Method}}
• Payment ID: {{Payment_ID}}
• In Memory Of: {{Additional_Details}}

Submitted on: {{Submitted_On}}
Open in admin panel: {{CRM_Link}}

*Action Required*
Verify settlement in Razorpay and send official receipt / donor thank-you acknowledgement.

_Internal notification — for the authorised team only._`;

const waDonationVisitor: WhatsAppTemplateDef = {
  key: "website.whatsapp-donation-visitor",
  name: "Donation Receipt (WhatsApp)",
  group: "Website",
  channel: "whatsapp",
  trigger: "To the donor on WhatsApp right after donation payment is verified",
  live: true,
  variables: WA_DONATION_VARIABLES,
  campaignEnv: "AISENSY_CAMPAIGN_DONATION_VISITOR",
  body: WA_DONATION_VISITOR_BODY,
  defaultParams: variablesIn(WA_DONATION_VISITOR_BODY),
};

const waDonationTeam: WhatsAppTemplateDef = {
  key: "website.whatsapp-donation-team",
  name: "New Donation Received (WhatsApp)",
  group: "Website",
  channel: "whatsapp",
  trigger: "To the team's WhatsApp number when a donation payment succeeds",
  live: true,
  variables: WA_DONATION_VARIABLES,
  campaignEnv: "AISENSY_CAMPAIGN_DONATION_TEAM",
  recipientEnv: "ADMIN_WHATSAPP_NUMBER",
  body: WA_DONATION_TEAM_BODY,
  defaultParams: variablesIn(WA_DONATION_TEAM_BODY),
};

const WA_VOLUNTEER_VARIABLES: TemplateVariable[] = [
  waVar("Name", "Volunteer's name", "Amit Sharma"),
  waVar("Registration_Number", "Volunteer ID", "MV-VOL-2026-000001"),
  waVar("City_Area", "City and state", "Ghaziabad, Uttar Pradesh"),
  waVar("Service_Requirement", "Preferred role", "Family Coordination"),
  waVar("Date_Time", "Availability", "Weekends • Morning"),
  waVar("Mobile", "Volunteer's mobile", "+91 9876543210"),
  waVar("Email", "Volunteer's email", "amit.sharma@example.com"),
  waVar("Submitted_On", "Registration timestamp (IST)", "5 Dec 2026, 4:30 PM"),
  waVar("CRM_Link", "Admin link to volunteers CRM", "https://admin.ensis.in/volunteer-applications"),
];

const WA_VOLUNTEER_VISITOR_BODY = `*Namaste, {{Name}} ji*

Thank you for registering as a volunteer with *Ensis*. Your application has been received and is awaiting verification by our Volunteer Relations Team.

*Your Details*
• Volunteer ID: {{Registration_Number}}
• City: {{City_Area}}
• Preferred Role: {{Service_Requirement}}
• Availability: {{Date_Time}}

Our coordinator will call you shortly for a brief screening conversation.

24×7 Helpline: +91 9654900525
Website: www.ensis.in

Namaste
*Team Ensis*`;

const WA_VOLUNTEER_TEAM_BODY = `*NEW VOLUNTEER REGISTRATION*
_Website form | Ensis_

*Applicant Details*
• Name: {{Name}}
• Phone: {{Mobile}}
• Email: {{Email}}
• City: {{City_Area}}

*Application Details*
• Volunteer ID: *{{Registration_Number}}*
• Preferred Role: {{Service_Requirement}}
• Availability: {{Date_Time}}

Submitted on: {{Submitted_On}}
Open in admin panel: {{CRM_Link}}

*Action Required*
Verify the applicant's photograph and ID proof, then schedule a screening call before activating the profile.

_Internal notification — for the authorised team only._`;

const waVolunteerVisitor: WhatsAppTemplateDef = {
  key: "website.whatsapp-volunteer-visitor",
  name: "Volunteer Registration Received (WhatsApp)",
  group: "Website",
  channel: "whatsapp",
  trigger: "To the applicant on WhatsApp right after volunteer registration",
  live: true,
  variables: WA_VOLUNTEER_VARIABLES,
  campaignEnv: "AISENSY_CAMPAIGN_VOLUNTEER_VISITOR",
  body: WA_VOLUNTEER_VISITOR_BODY,
  defaultParams: variablesIn(WA_VOLUNTEER_VISITOR_BODY),
};

const waVolunteerTeam: WhatsAppTemplateDef = {
  key: "website.whatsapp-volunteer-team",
  name: "New Volunteer Registration (WhatsApp)",
  group: "Website",
  channel: "whatsapp",
  trigger: "To the team's WhatsApp number when a volunteer registers on the website",
  live: true,
  variables: WA_VOLUNTEER_VARIABLES,
  campaignEnv: "AISENSY_CAMPAIGN_VOLUNTEER_TEAM",
  recipientEnv: "ADMIN_WHATSAPP_NUMBER",
  body: WA_VOLUNTEER_TEAM_BODY,
  defaultParams: variablesIn(WA_VOLUNTEER_TEAM_BODY),
};

/**
 * The fields the admin edits: every section the email shows, in the order of the email (as in the preview). Left out: the
 * inbox preview text (not shown in the email) and the small row labels of the careers details cards, which keep their wording
 * (the registration emails' details table is edited as a table, so its labels stay).
 */
function markEssential(keyOrKind: string, fields: TemplateField[]): TemplateField[] {
  const keepLabels = keyOrKind === "visitor";
  return fields.map((f) => ({ ...f, essential: f.key !== "preheader" && (keepLabels || !/^label[A-Z]/.test(f.key)) }));
}

for (const def of [candidateConfirmation, hrNewApplication, hrForward, emailOtp, ...careerSimple]) def.fields = markEssential(def.key, def.fields);

export const MESSAGE_TEMPLATES: TemplateDef[] = [...visitorTemplates, candidateConfirmation, hrNewApplication, hrForward, emailOtp, ...careerSimple, waRegistrationVisitor, waRegistrationTeam, waContactVisitor, waContactTeam, waPreBookingVisitor, waPreBookingTeam, waDonationVisitor, waDonationTeam, waVolunteerVisitor, waVolunteerTeam, chatVisitor, chatAdmin, chatCallbackVisitor, chatCallbackVisitorUrgent, chatCallbackAdmin, chatPackageDetails, chatOffTopicAlert, callSummaryCustomer, callSummaryTeam, waOtp];

export const templateDef = (key: string) => MESSAGE_TEMPLATES.find((t) => t.key === key);

/** The default wording of an email template: { fieldKey: text } */
export const defaultCopy = (key: string): Record<string, string> => {
  const def = templateDef(key);
  return def && def.channel === "email" ? fieldDefaults(def.fields) : {};
};

export const fieldDefaults = (fields: TemplateField[]): Record<string, string> => Object.fromEntries(fields.map((f) => [f.key, f.default]));
