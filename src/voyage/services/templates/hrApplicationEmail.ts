import fs from "fs";
import path from "path";
import { clamp, esc, formatSubmittedAt, matchLabel, type BreakdownRow, type EmailAttachment } from "./candidateApplicationEmail";
import { defaultCopy } from "../../modules/messageTemplates/messageTemplates.definitions";
import { renderHtml, renderPlain } from "../../modules/messageTemplates/messageTemplates.render";

/**
 * "New Application Received" email sent to the HR team when a candidate submits the careers form.
 *
 * An exact copy of the approved design (a 1024px wide artwork) rebuilt as a table layout with inline styles, so it renders the
 * same in Gmail, Outlook, Apple Mail and phone mail apps. The banner (logo and the Varanasi photo) is one picture; every
 * other word, number, bar and the score ring is live from the real application. Icons are attached to the email (cid:), the
 * candidate's photo and the CV link point at the files in Cloudinary.
 *
 * Laptop / tablet: the 700px design. Phones (max-width 620px): the cards stack, the four steps stack and the text gets larger.
 * Font: Poppins like the website (mail apps that do not load web fonts show Arial).
 *
 * Pictures: backend/assets/email/hr (header.jpg and icons/*.png).
 */

/** Design px (the artwork is 1024 wide) → email px (700 wide) */
const K = 700 / 1024;
const f = (n: number) => Math.round(n * K * 2) / 2;

const NAVY = "#06215c";
const INK = "#1b2f63";
const GOLD = "#d9941a";
const LINE = "#e2e6ef";
const GREEN_BG = "#eaf5e6";
const GREEN_TEXT = "#1d5a2a";
const FONT = "'Poppins','Helvetica Neue',Helvetica,Arial,sans-serif";

const ASSET_DIRS = [
  path.resolve(process.cwd(), "assets/email/hr"),
  path.resolve(__dirname, "../../../assets/email/hr"),
  path.resolve(__dirname, "../../../../assets/email/hr"),
];
const assetDir = () => ASSET_DIRS.find((p) => fs.existsSync(p)) ?? ASSET_DIRS[0];

export interface HrApplicationData {
  applicationId: string;
  jobTitle: string;
  submittedAt: Date;
  source?: string;
  status?: string;
  candidate: {
    name: string;
    email: string;
    phone: string;
    location: string;
    /** Shown after the date of birth, e.g. "Male" */
    gender?: string;
    dateOfBirth?: string;
    linkedin?: string;
    /** Public URL of the candidate's photo (a silhouette is shown without one) */
    photo?: string;
  };
  cv?: { fileName: string; sizeBytes: number; url: string };
  matchScore: number;
  eligible: boolean;
  /** Six rows in the order of BREAKDOWN_LABELS (candidate email) */
  breakdown: BreakdownRow[];
  /** "Key Highlights" from the CV and the AI analysis (up to six lines) */
  highlights: string[];
  supportEmail?: string;
}

const formatSize = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)}MB` : `${Math.max(1, Math.round(bytes / 1024))}KB`);

/** The wording of this email (admin: Message Templates → New Application (to HR)); the defaults when not given */
export const HR_NEW_APPLICATION_TEMPLATE = "careers.hr-new-application";

export const buildHrApplicationEmail = (data: HrApplicationData, copy: Record<string, string> = defaultCopy(HR_NEW_APPLICATION_TEMPLATE)) => {
  const dir = assetDir();
  const used = new Map<string, string>();
  const img = (cid: string, file: string, width: number, alt = "", style = "") => {
    used.set(cid, file);
    return `<img src="cid:${cid}" width="${width}" alt="${esc(alt)}" style="display:block;border:0;outline:none;text-decoration:none;width:${width}px;height:auto;${style}">`;
  };
  const icon = (name: string, size: number, style = "") => img(`h-${name}`, `icons/${name}.png`, size, "", style);

  const score = clamp(data.matchScore);
  const c = data.candidate;
  const job = esc(data.jobTitle);
  const appId = esc(data.applicationId);
  const when = esc(formatSubmittedAt(data.submittedAt));
  const supportEmail = data.supportEmail ?? process.env.CAREERS_SUPPORT_EMAIL ?? "info@ensis.in";
  const rows = Array.from({ length: 6 }, (_, i) => clamp(data.breakdown?.[i]?.value ?? 0));
  const label = matchLabel(score);

  const text = (size: number, color = INK, extra = "") => `font-family:${FONT};font-size:${f(size)}px;color:${color};line-height:1.25;${extra}`;
  const heading = (size: number, color = NAVY) => `font-family:${FONT};font-size:${f(size)}px;line-height:1.2;font-weight:700;color:${color};margin:0;`;
  const card = `border:1px solid ${LINE};border-radius:${f(14)}px;background:#ffffff;`;
  const gap = (h: number) => `<tr><td height="${f(h)}" style="height:${f(h)}px;line-height:${f(h)}px;font-size:1px">&nbsp;</td></tr>`;
  const br = `<br class="d-br">`;

  // The editable wording: a new line is the design's laptop-only break (t) or a break everywhere (always)
  const vars = { candidate_name: c.name, job_title: data.jobTitle, application_id: data.applicationId, match_score: score, support_email: supportEmail };
  const t = (key: string, lineBreak = ` ${br}`) => renderHtml(copy[key] ?? "", vars, { br: lineBreak, links: `color:${NAVY};font-weight:700;text-decoration:none` });
  const always = (key: string) => t(key, "<br>");
  const plainText = (key: string) => renderPlain(copy[key] ?? "", vars);
  const status = data.status ? esc(data.status) : t("status");
  const source = data.source ? esc(data.source) : t("source");

  // ---- card title row: icon + heading (+ small suffix)
  const title = (iconName: string, size: number, html: string, sub = "") => `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td valign="middle">${icon(iconName, f(size))}</td>
      <td width="${f(14)}">&nbsp;</td>
      <td valign="middle" style="${heading(20)}">${html}${sub ? ` <span style="${text(13.5, NAVY, "font-weight:400;")}">${sub}</span>` : ""}</td>
    </tr></table>`;

  // ---- candidate rows
  const crow = (iconName: string, value: string, bold = false) => `
    <tr>
      <td width="${f(38)}" valign="middle" style="padding:${f(3.2)}px 0">${icon(iconName, f(25))}</td>
      <td valign="middle" style="padding:${f(3.2)}px 0;${text(bold ? 16 : 15, NAVY, bold ? "font-weight:700;" : "")}word-break:break-word">${value}</td>
    </tr>`;
  const genderLabel = c.gender ? c.gender.charAt(0).toUpperCase() + c.gender.slice(1).toLowerCase() : "";
  const dobGender = [c.dateOfBirth, genderLabel].filter(Boolean).map((v) => esc(v as string)).join(" &nbsp;|&nbsp; ");
  const linkedin = c.linkedin ? esc(c.linkedin.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")) : "";
  const photo = c.photo
    ? `<img src="${esc(c.photo)}" width="${f(166)}" alt="${esc(c.name)}" style="display:block;border:0;width:${f(166)}px;height:${f(182)}px;object-fit:cover;border-radius:${f(10)}px;background:#e9edf5">`
    : img("h-avatar", "icons/avatar.png", f(166), c.name, `height:${f(182)}px;border-radius:${f(10)}px;`);

  // ---- application detail rows
  const drow = (iconName: string, labelText: string, value: string, chip = false, last = false) => `
    <tr>
      <td width="${f(46)}" valign="middle" style="padding:${f(1.6)}px 0;${last ? "" : `border-bottom:1px solid ${LINE};`}">${icon(iconName, f(24))}</td>
      <td width="${f(160)}" valign="middle" style="padding:${f(1.6)}px 0;${last ? "" : `border-bottom:1px solid ${LINE};`}${text(14.5, INK)}">${labelText}</td>
      <td valign="middle" style="padding:${f(1)}px 0 ${f(1)}px ${f(12)}px;${last ? "" : `border-bottom:1px solid ${LINE};`}border-left:1px solid ${LINE}">${
        chip
          ? `<span style="display:inline-block;background:#dcf2dc;border-radius:${f(8)}px;padding:${f(4)}px ${f(12)}px;${text(14.2, NAVY, "font-weight:700;")}">${value}</span>`
          : `<span style="${text(14.4, NAVY, "font-weight:700;")}">${value}</span>`
      }</td>
    </tr>`;

  // ---- score ring (conic gradient; a plain gold circle where unsupported)
  const ringOuter = f(118);
  const ringInner = f(118 - 22);
  const gold = Math.round(score * 10) / 10;
  const ring = `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto"><tr>
      <td align="center" valign="middle" width="${ringOuter}" height="${ringOuter}" bgcolor="${score > 0 ? "#d9a521" : "#dcdde2"}" style="width:${ringOuter}px;height:${ringOuter}px;border-radius:50%;background-color:${score > 0 ? "#d9a521" : "#dcdde2"};background-image:conic-gradient(from 0deg,#d9a521 0%,#d9a521 ${gold * 0.59}%,#06214a ${gold * 0.59}%,#06214a ${gold}%,#dcdde2 ${gold}%,#dcdde2 100%)">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td align="center" valign="middle" width="${ringInner}" height="${ringInner}" bgcolor="#ffffff" style="width:${ringInner}px;height:${ringInner}px;border-radius:50%;background:#ffffff;text-align:center">
            <div data-fixed="1" style="${text(score >= 100 ? 26 : 32, NAVY, "font-weight:700;line-height:1;")}">${score}%</div>
            <div data-fixed="1" style="${text(12, NAVY, "font-weight:600;line-height:1.1;margin-top:" + f(3) + "px;")}">Match Score</div>
          </td>
        </tr></table>
      </td>
    </tr></table>`;

  // ---- match breakdown metric
  const metric = (labelText: string, value: number) => `
    <div style="${text(13.5, INK, "line-height:1.2;")}">${labelText}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:${f(5)}px 0 ${f(10)}px 0"><tr>
      <td valign="middle">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:separate;border-radius:${f(7)}px;overflow:hidden;background:#e1e2e6"><tr>
          ${value > 0 ? `<td width="${value}%" height="${f(14)}" bgcolor="#001f57" style="width:${value}%;height:${f(14)}px;line-height:${f(14)}px;font-size:1px;background:#001f57">&nbsp;</td>` : ""}
          ${value < 100 ? `<td width="${100 - value}%" height="${f(14)}" bgcolor="#e1e2e6" style="width:${100 - value}%;height:${f(14)}px;line-height:${f(14)}px;font-size:1px;background:#e1e2e6">&nbsp;</td>` : ""}
        </tr></table>
      </td>
      <td width="${f(52)}" align="right" valign="middle" style="${text(14, NAVY, "font-weight:700;")}">${value}%</td>
    </tr></table>`;

  const highlights = (data.highlights.length ? data.highlights : ["Profile reviewed against the job requirements"]).slice(0, 6);
  const highlight = (t: string) => `
    <tr>
      <td width="${f(44)}" valign="top" style="padding:${f(2)}px 0">${icon("checksq", f(23))}</td>
      <td valign="top" style="padding:${f(3)}px 0 ${f(2)}px 0;${text(14.2, NAVY, "line-height:1.25;")}">${esc(t)}</td>
    </tr>`;

  const step = (n: number, iconName: string, titleText: string, body: string, w: number) => `
    <td class="stack step" width="${f(w)}" valign="top" style="width:${f(w)}px;border:1px solid ${LINE};border-radius:${f(10)}px;padding:${f(6)}px ${f(10)}px ${f(7)}px ${f(12)}px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:${f(3)}px"><tr>
        <td valign="middle">${img(`h-n${n}`, `icons/n${n}.png`, f(36))}</td>
        <td width="${f(14)}">&nbsp;</td>
        <td valign="middle">${icon(iconName, f(36))}</td>
      </tr></table>
      <div style="${heading(15)}">${titleText}</div>
      <div style="${text(13.6, INK, "line-height:1.22;margin-top:" + f(3) + "px;")}">${body}</div>
    </td>`;
  const chevron = `<td class="hide-m" width="${f(32)}" align="center" valign="middle">${img("h-chevron", "icons/chevron.png", f(16))}</td>`;

  const note = (html: string) => `
    <tr>
      <td width="${f(36)}" valign="top" style="padding:${f(2.5)}px 0">${icon("note-check", f(18))}</td>
      <td style="${text(13.4, INK, "line-height:1.25;")}padding-bottom:${f(2)}px">${html}</td>
    </tr>`;

  const recText =
    score >= 70
      ? `The candidate may be considered for the next stage of ${br}evaluation based on stated skills, experience and qualifications.${br} Final decision to be taken by HR after detailed review.`
      : `The candidate meets the basic requirements and may be ${br}considered after a detailed review of the CV and documents. ${br}Final decision to be taken by HR after detailed review.`;
  const eligibleText = data.eligible
    ? `The candidate&rsquo;s profile matches well with the job requirements based on skills, experience and qualifications stated in the CV.`
    : `The candidate&rsquo;s profile needs a closer look against the job requirements based on skills, experience and qualifications. Please review the CV.`;

  const bodyWidth = 700;
  const side = f(20);
  const preheader = esc(plainText("preheader"));

  const rawHtml = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>New Application Received – Ensis</title>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
  <!--[if mso]><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
  <style>
    body{margin:0;padding:0;width:100% !important;background:#ffffff;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
    table{border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0}
    img{-ms-interpolation-mode:bicubic}
    a{color:inherit}
    @media only screen and (max-width:620px){
      .wrap{width:100% !important;min-width:0 !important}
      br.d-br{display:none !important}
      .ovl{margin-top:0 !important;padding-top:8px !important}
      .nopad-m{padding-left:0 !important;padding-right:0 !important}
      /*MOBILE_FONTS*/
      .stack{display:block !important;width:100% !important;box-sizing:border-box}
      .hide-m{display:none !important}
      .side-m{padding-left:12px !important;padding-right:12px !important}
      .step{margin-bottom:10px}
      .gap-m{display:block !important;height:10px !important;line-height:10px !important;font-size:1px !important}
      .photo-m{padding-bottom:12px !important}
      .nowrap-d{white-space:normal !important}
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#ffffff">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all">${preheader}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff"><tr><td align="center" style="padding:0">
  <table role="presentation" class="wrap" width="${bodyWidth}" cellpadding="0" cellspacing="0" border="0" style="width:${bodyWidth}px;max-width:100%;background:#ffffff;font-family:${FONT};color:${INK}">

    <!-- Banner: the artwork is cut in two so the heading sits beside the photo without a negative margin (Gmail drops those, which
         left the heading stuck under the picture): logo + heading text on the left, the Varanasi photo on the right. On a phone
         the two halves stack. The paragraph runs the full width under both. -->
    <tr><td style="padding:0">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td class="stack" width="${f(585)}" valign="top" height="${f(268)}" style="width:${f(585)}px;height:${f(268)}px;padding:0;vertical-align:top">
          <table role="presentation" width="100%" height="${f(268)}" cellpadding="0" cellspacing="0" border="0" style="height:${f(268)}px"><tr>
            <td valign="top" style="padding:0;line-height:0;font-size:0">${img("h-header-l", "header-l.jpg", f(585), "Ensis", "width:100%;max-width:" + f(585) + "px;")}</td>
          </tr><tr>
            <td class="side-m" valign="middle" style="padding:${f(2)}px ${f(10)}px ${f(2)}px ${f(38)}px">
              <div style="${text(42, NAVY, "font-weight:700;line-height:1.1;")}"><span class="nowrap-d" style="white-space:nowrap">New Application <span style="color:${GOLD}">Received</span></span></div>
              <div style="${text(19.2, NAVY, "line-height:1.3;margin-top:" + f(3) + "px;")}">Candidate Details, AI Screening Result &amp; Recommendation</div>
              <div style="${heading(20.4)}margin-top:${f(8)}px">Dear HR Team,</div>
            </td>
          </tr></table>
        </td>
        <td class="stack" valign="top" style="padding:0;line-height:0;font-size:0;vertical-align:top">${img("h-header-r", "header-r.jpg", f(439), "Varanasi ghat at sunrise", "width:100%;max-width:" + f(439) + "px;margin-left:auto;")}</td>
      </tr></table>
    </td></tr>
    <tr><td class="side-m" style="padding:${f(0)}px ${f(38)}px ${f(6)}px ${f(38)}px">
      <div style="${text(16.8, NAVY, "line-height:1.27;")}">We have received a new application for the position of <strong>${job}</strong> ${br}at Ensis. Please find below the candidate&rsquo;s profile, AI screening ${br}result and analysis. Kindly review the details and take the next steps as per the recruitment process.</div>
    </td></tr>

    <tr><td class="side-m" style="padding:0 ${side}px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      ${gap(6)}
      <!-- Candidate Profile + Application Details -->
      <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td class="stack" width="${f(487)}" valign="top" style="width:${f(487)}px;${card}padding:${f(10)}px ${f(14)}px ${f(12)}px ${f(14)}px">
            ${title("user", 38, t("profileTitle"))}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:${f(8)}px"><tr>
              <td class="stack photo-m" width="${f(172)}" valign="top" style="padding-right:${f(6)}px">${photo}</td>
              <td class="stack" valign="top">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  ${crow("user", esc(c.name), true)}
                  ${crow("mail", esc(c.email))}
                  ${crow("phone", esc(c.phone))}
                  ${crow("pin", esc(c.location || "—"))}
                  ${dobGender ? crow(c.dateOfBirth ? "cal" : "user", dobGender) : ""}
                  ${linkedin ? crow("linkedin", linkedin) : ""}
                </table>
              </td>
            </tr></table>
          </td>
          <td class="gap-m" width="${f(12)}" style="width:${f(12)}px;font-size:1px">&nbsp;</td>
          <td class="stack" width="${f(487)}" valign="top" style="width:${f(487)}px;${card}padding:${f(10)}px ${f(14)}px ${f(10)}px ${f(14)}px">
            ${title("doc", 38, t("detailsTitle"))}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:${f(10)}px">
              ${drow("doc", t("labelApplicationId"), appId)}
              ${drow("grad", t("labelPosition"), job)}
              ${drow("cal", t("labelDate"), when)}
              ${drow("globe", t("labelSource"), source)}
              ${drow("clock", t("labelStatus"), status, true, true)}
            </table>
          </td>
        </tr></table>
      </td></tr>

      ${gap(14)}
      <!-- AI Screening Result + Match Breakdown -->
      <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td class="stack" width="${f(400)}" valign="top" style="width:${f(400)}px;${card}padding:${f(8)}px ${f(12)}px ${f(10)}px ${f(14)}px">
            ${title("chart", 36, t("screeningTitle"))}
            <div style="${text(10.8, INK, "line-height:1.2;margin:" + f(2) + "px 0 0 " + f(52) + "px;")}"><span class="nowrap-d" style="white-space:nowrap">${t("screeningText")}</span></div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:${f(22)}px"><tr>
              <td class="stack" width="${f(124)}" valign="middle" align="center" style="width:${f(124)}px">${ring}</td>
              <td class="stack" width="${f(8)}" style="width:${f(8)}px;font-size:1px">&nbsp;</td>
              <td class="stack" valign="middle">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:${GREEN_BG};border-radius:${f(10)}px;border-collapse:separate"><tr><td style="padding:${f(8)}px ${f(12)}px ${f(9)}px ${f(12)}px;width:100%">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                    <td valign="middle">${icon("circle-check", f(22))}</td>
                    <td width="${f(7)}">&nbsp;</td>
                    <td valign="middle" style="${heading(15, GREEN_TEXT)}">${data.eligible ? t("eligibleTitle") : t("reviewTitle")}</td>
                  </tr></table>
                  <div style="${text(15, NAVY, "line-height:1.45;margin-top:" + f(5) + "px;width:100%;display:block;")}">${eligibleText}</div>
                </td></tr></table>
              </td>
            </tr></table>
          </td>
          <td class="gap-m" width="${f(12)}" style="width:${f(12)}px;font-size:1px">&nbsp;</td>
          <td class="stack" width="50%" valign="top" style="${card}padding:${f(10)}px ${f(14)}px ${f(2)}px ${f(14)}px">
            ${title("crown", 36, t("breakdownTitle"))}
            <div style="${text(10.8, INK, "line-height:1.2;margin:" + f(2) + "px 0 0 " + f(50) + "px;")}"><span class="nowrap-d" style="white-space:nowrap">${t("breakdownText")}</span></div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:${f(10)}px"><tr>
              <td class="stack nopad-m" width="50%" valign="top" style="padding-right:${f(14)}px">${metric("Relevant Experience", rows[0])}${metric("Service Coordination", rows[2])}${metric("Communication Skills", rows[4])}</td>
              <td class="stack nopad-m" width="50%" valign="top" style="padding-left:${f(6)}px">${metric("Education &amp; Qualifications", rows[1])}${metric("Process &amp; Coordination Skills", rows[3])}${metric("Role Requirements", rows[5])}</td>
            </tr></table>
          </td>
        </tr></table>
      </td></tr>

      ${gap(8)}
      <!-- Key Highlights + (Resume & Documents, AI Recommendation) -->
      <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td class="stack" width="50%" valign="top" style="${card}padding:${f(10)}px ${f(14)}px ${f(8)}px ${f(14)}px">
            ${title("list", 36, t("highlightsTitle"), t("highlightsNote"))}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:${f(10)}px">${highlights.map(highlight).join("")}</table>
          </td>
          <td class="gap-m" width="${f(12)}" style="width:${f(12)}px;font-size:1px">&nbsp;</td>
          <td class="stack" width="${f(487)}" valign="top" style="width:${f(487)}px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr><td style="${card}padding:${f(10)}px ${f(14)}px ${f(10)}px ${f(14)}px">
                ${title("doc", 34, t("cvTitle"))}
                ${
                  data.cv
                    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:${f(10)}px"><tr>
                  <td width="${f(48)}" valign="middle">${icon("pdf", f(36))}</td>
                  <td valign="middle" style="${text(14.4, NAVY, "font-weight:700;line-height:1.2;")}word-break:break-all">${esc(data.cv.fileName)}<div style="${text(12.4, INK, "font-weight:400;margin-top:" + f(3) + "px;")}">${formatSize(data.cv.sizeBytes)} &nbsp;|&nbsp; ${when}</div></td>
                  ${
                    data.cv.url
                      ? `<td width="${f(170)}" align="right" valign="middle"><a href="${esc(data.cv.url)}" style="display:inline-block;white-space:nowrap;background:${NAVY};border-radius:${f(8)}px;padding:${f(11)}px ${f(16)}px;text-decoration:none;${text(14.1, "#ffffff", "font-weight:700;")}"><span style="display:inline-block;vertical-align:middle;margin-right:${f(10)}px;line-height:0">${icon("download", f(22))}</span><span style="vertical-align:middle">${t("cvButton")}</span></a></td>`
                      : `<td width="${f(170)}" align="right" valign="middle" style="${text(13.4, NAVY, "font-weight:700;")}">${t("cvAttached")}</td>`
                  }
                </tr></table>`
                    : `<div style="${text(14, INK, "margin-top:" + f(10) + "px;")}">${t("noCv")}</div>`
                }
              </td></tr>
              ${gap(8)}
              <tr><td style="${card}padding:${f(10)}px ${f(14)}px ${f(12)}px ${f(14)}px">
                ${title("bulb", 34, t("recommendationTitle"))}
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:${f(8)}px;background:${GREEN_BG};border-radius:${f(10)}px;border-collapse:separate"><tr>
                  <td width="${f(54)}" valign="middle" style="padding:${f(6)}px 0 ${f(6)}px ${f(8)}px">${icon("users", f(42))}</td>
                  <td valign="top" style="padding:${f(6)}px ${f(6)}px ${f(6)}px ${f(2)}px"><div style="${heading(17.5, GREEN_TEXT)}">${esc(label)}</div>
                    <div style="${text(10.6, NAVY, "line-height:1.2;margin-top:" + f(2) + "px;")}"><span class="nowrap-d" style="white-space:nowrap">${recText}</span></div></td>
                </tr></table>
              </td></tr>
            </table>
          </td>
        </tr></table>
      </td></tr>

      ${gap(8)}
      <!-- Suggested Next Steps for HR -->
      <tr><td style="${card}padding:${f(10)}px ${f(12)}px ${f(12)}px ${f(12)}px">
        <div style="padding-left:${f(2)}px">${title("target", 38, t("nextTitle"))}</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:${f(8)}px"><tr>
          ${step(1, "s-file", t("step1Title"), t("step1Text"), 218)}
          ${chevron}
          ${step(2, "s-users", t("step2Title"), t("step2Text"), 218)}
          ${chevron}
          ${step(3, "s-cal", t("step3Title"), t("step3Text"), 208)}
          ${chevron}
          ${step(4, "s-mail", t("step4Title"), t("step4Text"), 208)}
        </tr></table>
      </td></tr>

      ${gap(8)}
      <!-- Important Note + Need Any Assistance? -->
      <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td class="stack" width="${f(554)}" valign="top" style="width:${f(554)}px;${card}padding:${f(8)}px ${f(14)}px ${f(4)}px ${f(14)}px">
            ${title("info", 32, t("noteTitle"))}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:${f(6)}px 0 0 ${f(10)}px">
              ${note(t("note1"))}
              ${note(t("note2"))}
              ${note(t("note3"))}
              ${note(t("note4"))}
            </table>
          </td>
          <td class="gap-m" width="${f(12)}" style="width:${f(12)}px;font-size:1px">&nbsp;</td>
          <td class="stack" valign="top" style="${card}padding:${f(12)}px ${f(16)}px ${f(12)}px ${f(14)}px">
            ${title("headset", 34, t("helpTitle"))}
            <div style="${text(14.4, NAVY, "line-height:1.35;margin-top:" + f(8) + "px;")}">${t("helpText")}</div>
          </td>
        </tr></table>
      </td></tr>

      ${gap(12)}
      <tr><td style="padding:${f(2)}px ${f(14)}px 0 ${f(14)}px">
        <div style="${text(14.8, INK, "line-height:1.3;")}">${t("regards")}</div>
        <div style="${heading(16.1)}line-height:1.3">${always("signature")}</div>
      </td></tr>
      ${gap(18)}
      <!-- Bottom bar -->
      <tr><td height="${f(5)}" bgcolor="${GOLD}" style="height:${f(5)}px;line-height:${f(5)}px;font-size:1px;background:${GOLD}">&nbsp;</td></tr>
      <tr><td height="${f(28)}" bgcolor="#002058" style="height:${f(28)}px;line-height:${f(28)}px;font-size:1px;background:#002058">&nbsp;</td></tr>
    </table>
    </td></tr>
  </table>
  </td></tr></table>
</body>
</html>`;

  // Phones: every font size gets a larger phone size (a class per size)
  const sizes = new Set<number>();
  const html = rawHtml
    .replace(/<([a-z][a-z0-9]*)\b([^>]*)>/gi, (tag, _name: string, attrs: string) => {
      const m = /style="[^"]*?font-size:([\d.]+)px/i.exec(attrs);
      if (!m || /data-fixed/.test(attrs)) return tag;
      const key = Math.round(parseFloat(m[1]) * 10);
      sizes.add(key);
      const cls = `fs${key}`;
      return /\bclass="/i.test(attrs) ? tag.replace(/\bclass="/i, `class="${cls} `) : tag.replace(/^<([a-z][a-z0-9]*)/i, `<$1 class="${cls}"`);
    })
    .replace(
      "/*MOBILE_FONTS*/",
      [...sizes].map((k) => `.fs${k}{font-size:${Math.round(Math.min(24, Math.max(13, (k / 10) * 1.28)) * 2) / 2}px !important}`).join("\n      "),
    );

  const plain = [
    `${plainText("title")} ${plainText("titleAccent")}`,
    plainText("subtitle"),
    "",
    plainText("greeting"),
    plainText("intro"),
    "",
    "CANDIDATE PROFILE",
    `Name: ${c.name}`,
    `Email: ${c.email}`,
    `Phone: ${c.phone}`,
    `Location: ${c.location}`,
    ...(dobGender ? [`${[c.dateOfBirth, genderLabel].filter(Boolean).join(" | ")}`] : []),
    ...(c.linkedin ? [`LinkedIn: ${c.linkedin}`] : []),
    "",
    "APPLICATION DETAILS",
    `Application ID: ${data.applicationId}`,
    `Position Applied For: ${data.jobTitle}`,
    `Application Date: ${formatSubmittedAt(data.submittedAt)}`,
    `Application Source: ${data.source ?? plainText("source")}`,
    `Application Status: ${data.status ?? plainText("status")}`,
    "",
    "AI SCREENING RESULT",
    `${score}% Match Score – ${data.eligible ? plainText("eligibleTitle") : plainText("reviewTitle")}`,
    `- Relevant Experience: ${rows[0]}%`,
    `- Education & Qualifications: ${rows[1]}%`,
    `- Service Coordination: ${rows[2]}%`,
    `- Process & Coordination Skills: ${rows[3]}%`,
    `- Communication Skills: ${rows[4]}%`,
    `- Role Requirements: ${rows[5]}%`,
    "",
    "KEY HIGHLIGHTS",
    ...highlights.map((h) => `- ${h}`),
    "",
    ...(data.cv ? ["RESUME", `${data.cv.fileName} (${formatSize(data.cv.sizeBytes)})${data.cv.url ? `: ${data.cv.url}` : " - attached to this email"}`, ""] : []),
    "AI RECOMMENDATION",
    `${label}. ${score >= 70 ? plainText("recommendationStrong") : plainText("recommendationReview")}`,
    "",
    "SUGGESTED NEXT STEPS FOR HR",
    [1, 2, 3, 4].map((n) => `${n}. ${plainText(`step${n}Title`)}`).join("  "),
    "",
    plainText("regards"),
    renderPlain(copy.signature ?? "", vars, true),
  ].join("\n");

  const attachments: EmailAttachment[] = [...used.entries()].map(([cid, file]) => ({
    filename: path.basename(file),
    path: path.join(dir, file),
    cid,
    contentDisposition: "inline",
  }));

  return { subject: plainText("subject"), html, text: plain, attachments };
};
