import nodemailer from "nodemailer";
import EmailLog from "../models/careers/EmailLog.model";
import CareerHrSettings from "../models/careers/CareerHrSettings.model";
import { downloadFileBuffer } from "../modules/files/files.controller";
import { buildCandidateConfirmationEmail, CANDIDATE_CONFIRMATION_TEMPLATE, type BreakdownRow } from "./templates/candidateApplicationEmail";
import { buildHrApplicationEmail, HR_NEW_APPLICATION_TEMPLATE } from "./templates/hrApplicationEmail";
import { buildVisitorRegistrationEmail, type VisitorRegistrationData } from "./templates/visitorRegistrationEmail";
import { buildVisitorConfirmationEmail } from "./templates/visitorConfirmationEmail";
import { buildVolunteerActivatedEmail, buildVolunteerAdminEmail, buildVolunteerUserEmail } from "./templates/volunteerEmails";
import type { IVolunteerApplication } from "../models/volunteerApplication.model";
import { buildSimpleEmail } from "./templates/simpleEmail";
import { templateDef } from "../modules/messageTemplates/messageTemplates.definitions";
import { getEmailTemplate } from "../modules/messageTemplates/messageTemplates.service";
import type { TemplateVars } from "../modules/messageTemplates/messageTemplates.render";

export interface SendApplicationEmailOptions {
  recipientEmail: string;
  candidateName: string;
  jobTitle: string;
  applicationId: string;
  matchScore: number;
  submittedAt: Date;
  /** The role's location(s), shown as "Preferred Location" in the candidate email */
  location?: string;
  eligible?: boolean;
  /** The six rows of "Match Breakdown" (see candidateBreakdown) */
  breakdown?: BreakdownRow[];
  /** HR email: the candidate's details, CV file and the "Key Highlights" lines */
  candidate?: { phone?: string; location?: string; gender?: string; linkedin?: string; photo?: string };
  cv?: { fileName: string; sizeBytes: number; url: string };
  highlights?: string[];
}

/**
 * The six "Match Breakdown" rows of the candidate email, in the design's order, from the CV analysis. The analysis has no
 * communication score, so that row is the average of the skills and role-fit scores.
 */
export const candidateBreakdown = (breakdown?: {
  relevantExperience?: { score?: number };
  education?: { score?: number };
  industryExperience?: { score?: number };
  skills?: { score?: number };
  roleFit?: { score?: number };
}): BreakdownRow[] => {
  const n = (v?: number) => Math.max(0, Math.min(100, Math.round(v ?? 0)));
  const skills = n(breakdown?.skills?.score);
  const roleFit = n(breakdown?.roleFit?.score);
  return [
    { label: "Relevant Experience", value: n(breakdown?.relevantExperience?.score) },
    { label: "Education & Qualifications", value: n(breakdown?.education?.score) },
    { label: "Service Coordination", value: n(breakdown?.industryExperience?.score) },
    { label: "Process & Documentation Skills", value: skills },
    { label: "Communication Skills", value: Math.round((skills + roleFit) / 2) },
    { label: "Role Requirements", value: roleFit },
  ];
};

/** Sender shown on every careers email: SMTP_FROM_* first, then the older FROM_* names, then the SMTP login. */
export const getSender = () => ({
  name: process.env.SMTP_FROM_NAME || process.env.FROM_NAME || "Moksha Voyage Careers",
  email: process.env.SMTP_FROM_EMAIL || process.env.FROM_EMAIL || process.env.SMTP_USER || "noreply@mokshavoyage.in",
});

export const getTransporter = () => {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    console.warn("⚠️ SMTP credentials not fully configured.");
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    // SMTP_SECURE wins when set; otherwise port 465 means implicit TLS
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE.toLowerCase() === "true" : port === 465,
    auth: { user, pass },
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 30_000,
  });
};

/** HR recipients (To / CC / BCC) from Career Settings → HR & Workflow; CAREER_HR_EMAIL in .env overrides them; the admin address when none are set */
export async function hrRecipients(): Promise<{ to: string[]; cc: string[]; bcc: string[] }> {
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const fixed = text(process.env.CAREER_HR_EMAIL);
  if (fixed) return { to: fixed.split(",").map((e) => e.trim()).filter(Boolean), cc: [], bcc: [] };
  const settings: any = await CareerHrSettings.findOne({ key: "default" }).lean().catch(() => null);
  const active = (settings?.recipients || []).filter((r: any) => r?.active !== false && text(r?.email));
  const pick = (type: string) => active.filter((r: any) => (r.type || "to") === type).map((r: any) => text(r.email));
  const out = { to: pick("to"), cc: pick("cc"), bcc: pick("bcc") };
  if (!out.to.length) {
    const fallback = out.cc.shift() || out.bcc.shift() || process.env.CONTACT_ADMIN_EMAIL || process.env.SMTP_USER || "";
    if (fallback) out.to.push(fallback);
  }
  return out;
}

/**
 * A link HR can open for the candidate's CV. Cloudinary answers PDFs with 401 on its public address, so PDFs go through this
 * backend's /files/pdf proxy, which needs the backend's public address (PUBLIC_API_URL in .env). Without it there is no link
 * (a dead one must never reach HR) and the CV travels as an attachment instead.
 */
const cvPublicLink = (storedUrl: string, fileName: string): string => {
  if (!/^https:\/\//i.test(storedUrl)) return "";
  if (!/\.pdf($|\?)/i.test(storedUrl)) return storedUrl;
  const base = (process.env.PUBLIC_API_URL || "").trim().replace(/\/$/, "");
  if (!/^https?:\/\//i.test(base) || /localhost|127\.0\.0\.1/i.test(base)) return "";
  return `${base}/api/files/pdf?url=${encodeURIComponent(storedUrl)}&download=1&name=${encodeURIComponent(fileName)}`;
};

export const sendCandidateConfirmationEmail = async (
  options: SendApplicationEmailOptions
): Promise<boolean> => {
  const { candidateName, jobTitle, applicationId, matchScore, submittedAt } = options;
  // Fixed candidate address from .env (CAREER_CANDIDATE_EMAIL), e.g. while testing; else the CV's email
  const recipientEmail = (process.env.CAREER_CANDIDATE_EMAIL || "").trim() || options.recipientEmail;
  if (!recipientEmail) {
    // No address on the candidate (the CV had none and none was typed): say so in the email log instead of skipping silently
    await EmailLog.create({
      recipient: "(none)",
      subject: `Application Received (${applicationId})`,
      template: "CANDIDATE_APPLICATION_CONFIRMATION",
      status: "FAILED",
      error: "The candidate has no email address",
    }).catch(() => null);
    console.warn(`[EMAIL SKIPPED] Candidate ${candidateName} (${applicationId}) has no email address.`);
    return false;
  }

  // The Moksha Voyage "application submitted" email (templates/candidateApplicationEmail.ts), worded in admin Message Templates
  const template = await getEmailTemplate(CANDIDATE_CONFIRMATION_TEMPLATE);
  if (!template.enabled) {
    await EmailLog.create({
      recipient: recipientEmail,
      subject: `Application Received (${applicationId})`,
      template: "CANDIDATE_APPLICATION_CONFIRMATION",
      status: "FAILED",
      error: "Not sent: this email is switched off in admin Message Templates",
    }).catch(() => null);
    return false;
  }
  const { subject, html, text, attachments } = buildCandidateConfirmationEmail({
    candidateName,
    jobTitle,
    applicationId,
    location: options.location ?? "",
    submittedAt,
    matchScore,
    eligible: options.eligible ?? matchScore >= 40,
    breakdown: options.breakdown ?? [],
  }, template.copy);
  const { name: fromName, email: fromEmail } = getSender();

  // Create Email Log
  const log = await EmailLog.create({
    recipient: recipientEmail,
    subject,
    template: "CANDIDATE_APPLICATION_CONFIRMATION",
    status: "QUEUED",
  });

  const transporter = getTransporter();
  if (!transporter) {
    console.warn(`[EMAIL SKIPPED] No SMTP credentials. Email log ID: ${log._id}`);
    return false;
  }

  try {
    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: recipientEmail,
      subject,
      html,
      text,
      attachments,
    });

    log.status = "SENT";
    log.sentAt = new Date();
    await log.save();
    return true;
  } catch (err) {
    console.error("Failed to send candidate email:", err);
    log.status = "FAILED";
    log.error = (err as Error).message;
    await log.save();
    return false;
  }
};

export const sendAdminNotificationEmail = async (
  options: SendApplicationEmailOptions
): Promise<boolean> => {
  const recipients = await hrRecipients();
  if (!recipients.to.length) return false;
  // worded in admin Message Templates → New Application (to HR); switched off there: not sent
  const template = await getEmailTemplate(HR_NEW_APPLICATION_TEMPLATE);
  if (!template.enabled) return false;

  const { recipientEmail, candidateName, jobTitle, applicationId, matchScore, submittedAt } = options;

  // The HR "New Application Received" email (templates/hrApplicationEmail.ts)
  const { subject, html, text, attachments } = buildHrApplicationEmail({
    applicationId,
    jobTitle,
    submittedAt,
    candidate: {
      name: candidateName,
      email: recipientEmail,
      phone: options.candidate?.phone ?? "",
      location: options.candidate?.location ?? options.location ?? "",
      gender: options.candidate?.gender,
      linkedin: options.candidate?.linkedin,
      photo: options.candidate?.photo,
    },
    cv: options.cv ? { ...options.cv, url: cvPublicLink(options.cv.url, options.cv.fileName) } : undefined,
    matchScore,
    eligible: options.eligible ?? matchScore >= 40,
    breakdown: options.breakdown ?? [],
    highlights: options.highlights ?? [],
  }, template.copy);

  // The CV itself rides along (max 10 MB), so HR can open it without any link
  const cvFile = options.cv?.url ? await downloadFileBuffer(options.cv.url) : null;
  const mailAttachments = [...(attachments || []), ...(cvFile && cvFile.length <= 10 * 1024 * 1024 ? [{ filename: options.cv!.fileName, content: cvFile }] : [])];

  const log = await EmailLog.create({
    recipient: [...recipients.to, ...recipients.cc.map((e) => `cc:${e}`), ...recipients.bcc.map((e) => `bcc:${e}`)].join(", "),
    subject,
    template: "HR_NEW_APPLICATION",
    status: "QUEUED",
  }).catch(() => null);

  const transporter = getTransporter();
  if (!transporter) {
    if (log) {
      log.status = "FAILED";
      log.error = "SMTP credentials not configured";
      await log.save();
    }
    return false;
  }

  try {
    await transporter.sendMail({
      from: `"${getSender().name}" <${getSender().email}>`,
      to: recipients.to,
      cc: recipients.cc.length ? recipients.cc : undefined,
      bcc: recipients.bcc.length ? recipients.bcc : undefined,
      // HR can reply straight to the candidate
      replyTo: recipientEmail || undefined,
      subject,
      html,
      text,
      attachments: mailAttachments,
    });
    if (log) {
      log.status = "SENT";
      log.sentAt = new Date();
      await log.save();
    }
    return true;
  } catch (err) {
    console.error("Admin notification email error:", err);
    if (log) {
      log.status = "FAILED";
      log.error = (err as Error).message;
      await log.save();
    }
    return false;
  }
};

export interface SendHrForwardEmailOptions {
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  html: string;
  text?: string;
  // `cid` marks an image shown inside the email (the logo) rather than a downloadable file.
  attachments?: { filename: string; content: Buffer; cid?: string; contentType?: string }[];
}

// "Forward to HR" from admin Applications & AI Response; recipients come from
// Career Settings → HR & Workflow with their To / CC / BCC choice.
export const sendHrForwardEmail = async (options: SendHrForwardEmailOptions): Promise<{ sent: boolean; error?: string }> => {
  const { to, cc, bcc, subject, html, text, attachments } = options;
  if (to.length === 0) return { sent: false, error: "No To recipient" };

  const log = await EmailLog.create({
    recipient: [...to, ...cc.map((e) => `cc:${e}`), ...bcc.map((e) => `bcc:${e}`)].join(", "),
    subject,
    template: "HR_FORWARD_APPLICATION",
    status: "QUEUED",
  });

  const transporter = getTransporter();
  if (!transporter) {
    log.status = "FAILED";
    log.error = "SMTP credentials not configured";
    await log.save();
    return { sent: false, error: "SMTP credentials not configured" };
  }

  const { name: fromName, email: fromEmail } = getSender();
  try {
    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to,
      cc: cc.length ? cc : undefined,
      bcc: bcc.length ? bcc : undefined,
      subject,
      html,
      text,
      attachments,
    });
    log.status = "SENT";
    log.sentAt = new Date();
    await log.save();
    return { sent: true };
  } catch (err) {
    console.error("HR forward email error:", err);
    log.status = "FAILED";
    log.error = (err as Error).message;
    await log.save();
    return { sent: false, error: (err as Error).message };
  }
};

/**
 * "New Visitor Registration" email to the team when a visitor submits a form on a service page.
 * Goes to VISITOR_NOTIFY_EMAIL (comma separated), else CONTACT_ADMIN_EMAIL, else the SMTP login; the visitor's email is the reply-to.
 */
export const sendVisitorRegistrationEmail = async (data: VisitorRegistrationData): Promise<boolean> => {
  const to = (process.env.VISITOR_NOTIFY_EMAIL || process.env.CONTACT_ADMIN_EMAIL || process.env.SMTP_USER || "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
  if (!to.length) return false;

  const { subject, html, text, attachments } = buildVisitorRegistrationEmail(data);
  const log = await EmailLog.create({ recipient: to.join(", "), subject, template: "VISITOR_REGISTRATION", status: "QUEUED" }).catch(() => null);

  const transporter = getTransporter();
  if (!transporter) {
    if (log) {
      log.status = "FAILED";
      log.error = "SMTP credentials not configured";
      await log.save();
    }
    return false;
  }

  try {
    const { name, email } = getSender();
    await transporter.sendMail({ from: `"${name}" <${email}>`, to, replyTo: data.email || undefined, subject, html, text, attachments });
    if (log) {
      log.status = "SENT";
      log.sentAt = new Date();
      await log.save();
    }
    return true;
  } catch (err) {
    console.error("Visitor registration email error:", err);
    if (log) {
      log.status = "FAILED";
      log.error = (err as Error).message;
      await log.save();
    }
    return false;
  }
};

/**
 * "Registration Received" email to the visitor (only when they gave an email address). The replies go to the team's address
 * (VISITOR_REPLY_TO, else CONTACT_EMAIL / the SMTP sender).
 */
export const sendVisitorConfirmationEmail = async (data: VisitorRegistrationData): Promise<boolean> => {
  const to = (data.email || "").trim();
  if (!to) return false;

  const { subject, html, text, attachments } = buildVisitorConfirmationEmail(data);
  const log = await EmailLog.create({ recipient: to, subject, template: "VISITOR_CONFIRMATION", status: "QUEUED" }).catch(() => null);

  const transporter = getTransporter();
  if (!transporter) {
    if (log) {
      log.status = "FAILED";
      log.error = "SMTP credentials not configured";
      await log.save();
    }
    return false;
  }

  try {
    const { name, email } = getSender();
    await transporter.sendMail({
      from: `"${name}" <${email}>`,
      to,
      replyTo: process.env.VISITOR_REPLY_TO || process.env.CONTACT_EMAIL || undefined,
      subject,
      html,
      text,
      attachments,
    });
    if (log) {
      log.status = "SENT";
      log.sentAt = new Date();
      await log.save();
    }
    return true;
  } catch (err) {
    console.error("Visitor confirmation email error:", err);
    if (log) {
      log.status = "FAILED";
      log.error = (err as Error).message;
      await log.save();
    }
    return false;
  }
};

/**
 * Sends one of the simple career emails (admin Message Templates → Careers: Eligible, Interview Invitation, Offer …) with the
 * admin's wording. Nothing in the recruitment flow calls this yet; it is what a future HR action uses.
 */
export const sendTemplateEmail = async (key: string, to: string, vars: TemplateVars): Promise<{ sent: boolean; error?: string }> => {
  const def = templateDef(key);
  if (!def || def.channel !== "email" || def.layout !== "simple") return { sent: false, error: `"${key}" is not a simple email template` };
  const template = await getEmailTemplate(key);
  if (!template.enabled) return { sent: false, error: "This email is switched off in Message Templates" };
  const { subject, html, text } = buildSimpleEmail(template.copy, vars);
  const log = await EmailLog.create({ recipient: to, subject, template: key, status: "QUEUED" }).catch(() => null);
  const transporter = getTransporter();
  if (!transporter) {
    if (log) {
      log.status = "FAILED";
      log.error = "SMTP credentials not configured";
      await log.save();
    }
    return { sent: false, error: "SMTP credentials not configured" };
  }
  try {
    const { name, email } = getSender();
    await transporter.sendMail({ from: `"${name}" <${email}>`, to, subject, html, text });
    if (log) {
      log.status = "SENT";
      log.sentAt = new Date();
      await log.save();
    }
    return { sent: true };
  } catch (err) {
    if (log) {
      log.status = "FAILED";
      log.error = (err as Error).message;
      await log.save();
    }
    return { sent: false, error: (err as Error).message };
  }
};

/**
 * Sends volunteer confirmation email (to volunteer) and new registration alert (to admin team),
 * both logged in EmailLog so delivery status is visible in the admin panel.
 */
export const sendVolunteerRegistrationEmails = async (volunteer: IVolunteerApplication): Promise<{ userSent: boolean; adminSent: boolean }> => {
  const transporter = getTransporter();
  const { name: fromName, email: fromEmail } = getSender();

  let userSent = false;
  let adminSent = false;

  // 1. Confirmation to volunteer
  const userTo = (volunteer.email || "").trim();
  if (userTo) {
    const userMail = buildVolunteerUserEmail(volunteer);
    const userLog = await EmailLog.create({
      recipient: userTo,
      subject: userMail.subject,
      template: "VOLUNTEER_REGISTRATION_CONFIRMATION",
      status: "QUEUED",
    }).catch(() => null);

    if (!transporter) {
      if (userLog) {
        userLog.status = "FAILED";
        userLog.error = "SMTP credentials not configured";
        await userLog.save();
      }
    } else {
      try {
        await transporter.sendMail({
          from: `"${fromName}" <${fromEmail}>`,
          to: userTo,
          replyTo: process.env.VISITOR_REPLY_TO || process.env.CONTACT_EMAIL || undefined,
          subject: userMail.subject,
          html: userMail.html,
          text: userMail.text,
          attachments: userMail.attachments,
        });
        if (userLog) {
          userLog.status = "SENT";
          userLog.sentAt = new Date();
          await userLog.save();
        }
        userSent = true;
      } catch (err) {
        console.error("Volunteer confirmation email error:", err);
        if (userLog) {
          userLog.status = "FAILED";
          userLog.error = (err as Error).message;
          await userLog.save();
        }
      }
    }
  }

  // 2. Notification to team
  const adminTo = (process.env.VISITOR_NOTIFY_EMAIL || process.env.CONTACT_ADMIN_EMAIL || process.env.SMTP_USER || "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
  if (adminTo.length) {
    const adminMail = buildVolunteerAdminEmail(volunteer);
    const adminLog = await EmailLog.create({
      recipient: adminTo.join(", "),
      subject: adminMail.subject,
      template: "VOLUNTEER_REGISTRATION_ADMIN",
      status: "QUEUED",
    }).catch(() => null);

    if (!transporter) {
      if (adminLog) {
        adminLog.status = "FAILED";
        adminLog.error = "SMTP credentials not configured";
        await adminLog.save();
      }
    } else {
      try {
        await transporter.sendMail({
          from: `"${fromName}" <${fromEmail}>`,
          to: adminTo,
          replyTo: userTo || undefined,
          subject: adminMail.subject,
          html: adminMail.html,
          text: adminMail.text,
          attachments: adminMail.attachments,
        });
        if (adminLog) {
          adminLog.status = "SENT";
          adminLog.sentAt = new Date();
          await adminLog.save();
        }
        adminSent = true;
      } catch (err) {
        console.error("Volunteer admin email error:", err);
        if (adminLog) {
          adminLog.status = "FAILED";
          adminLog.error = (err as Error).message;
          await adminLog.save();
        }
      }
    }
  }

  return { userSent, adminSent };
};

/** Sends activation notice when an admin marks a volunteer ACTIVE. */
export const sendVolunteerActivatedEmail = async (volunteer: IVolunteerApplication): Promise<boolean> => {
  const to = (volunteer.email || "").trim();
  if (!to) return false;
  const mail = buildVolunteerActivatedEmail(volunteer);
  const log = await EmailLog.create({
    recipient: to,
    subject: mail.subject,
    template: "VOLUNTEER_ACTIVATED",
    status: "QUEUED",
  }).catch(() => null);

  const transporter = getTransporter();
  if (!transporter) {
    if (log) {
      log.status = "FAILED";
      log.error = "SMTP credentials not configured";
      await log.save();
    }
    return false;
  }

  try {
    const { name: fromName, email: fromEmail } = getSender();
    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to,
      replyTo: process.env.VISITOR_REPLY_TO || process.env.CONTACT_EMAIL || undefined,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      attachments: mail.attachments,
    });
    if (log) {
      log.status = "SENT";
      log.sentAt = new Date();
      await log.save();
    }
    return true;
  } catch (err) {
    console.error("Volunteer activation email error:", err);
    if (log) {
      log.status = "FAILED";
      log.error = (err as Error).message;
      await log.save();
    }
    return false;
  }
};
