import fs from "fs";
import path from "path";
import { defaultCopy } from "../../modules/messageTemplates/messageTemplates.definitions";
import { renderHtml, renderPlain } from "../../modules/messageTemplates/messageTemplates.render";

/**
 * "Application submitted" email sent to the candidate (careers form → Submit).
 *
 * An exact copy of the approved design (a 1024px wide artwork) rebuilt as a table layout with inline styles, so it renders the
 * same in Gmail, Outlook, Apple Mail and phone mail apps. The banner at the top (logo, title and the Varanasi photo) is one
 * picture; everything else is live text, so the candidate's own details, score and breakdown are real text and the bars are
 * table cells. Every picture is attached to the email itself (cid:), so nothing depends on a website being online or on
 * remote images being allowed.
 *
 * Laptop / tablet: the 700px design. Phones (max-width 620px): the banner is split in two (text, then photo), the two-column
 * cards stack and the four steps and footer icons wrap.
 *
 * Pictures: backend/assets/email/career (header*.jpg and icons/*.png). The score ring is drawn in code from the real score.
 */

/** Design px (the artwork is 1024 wide) → email px (700 wide) */
const K = 700 / 1024;
const f = (n: number) => Math.round(n * K * 2) / 2; // font sizes and lengths, to half a pixel

const NAVY = "#06215c";
const INK = "#1b2f63"; // body text
const MUTED = "#4a5a8c"; // labels
const GOLD = "#d9941a";
const GOLD_TEXT = "#ca880e";
const LINE = "#dfe3ec"; // card borders
// The website's font (Poppins). Mail apps that load web fonts (Apple Mail, iOS Mail, Samsung Mail …) show it; Gmail and Outlook
// do not load web fonts and fall back to Arial, so every size is set for Poppins (which is wider than Arial) and the fallback
// stays readable.
const FONT = "'Poppins','Helvetica Neue',Helvetica,Arial,sans-serif";
const FONT_SCALE = 0.9; // sizes in the artwork (Arial-like) → Poppins
const pf = (n: number) => f(n * FONT_SCALE);

// ─── Pictures ────────────────────────────────────────────────────────────────

const ASSET_DIRS = [
  path.resolve(process.cwd(), "assets/email/career"),
  path.resolve(__dirname, "../../../assets/email/career"),
  path.resolve(__dirname, "../../../../assets/email/career"),
];
const assetDir = () => ASSET_DIRS.find((p) => fs.existsSync(p)) ?? ASSET_DIRS[0];

export interface EmailAttachment {
  filename: string;
  path: string;
  cid: string;
  contentDisposition: "inline";
}

// ─── Content ─────────────────────────────────────────────────────────────────

export interface BreakdownRow {
  label: string;
  /** 0–100 */
  value: number;
}

export interface CandidateConfirmationData {
  candidateName: string;
  jobTitle: string;
  applicationId: string;
  /** The role's location(s), e.g. "Delhi NCR, Haridwar" */
  location: string;
  submittedAt: Date;
  /** AI profile match, 0–100 */
  matchScore: number;
  eligible: boolean;
  /** Up to six rows, two columns of three; see BREAKDOWN_LABELS */
  breakdown: BreakdownRow[];
  /** Status text in the details card */
  status?: string;
  supportEmail?: string;
}

/** The six rows of the design, in order: left column top to bottom, then right column */
export const BREAKDOWN_LABELS = [
  "Relevant Experience",
  "Education & Qualifications",
  "Service Coordination",
  "Process & Documentation Skills",
  "Communication Skills",
  "Role Requirements",
] as const;

export const esc = (value: string) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(Number.isFinite(n) ? n : 0)));

/** "17 Oct 2026, 11:24 AM" (India time) */
export const formatSubmittedAt = (date: Date) => {
  const d = new Date(date);
  const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(d);
  const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(d);
  return `${day}, ${time}`;
};

export const matchLabel = (score: number) => (score >= 80 ? "Strong Match" : score >= 60 ? "Good Match" : score >= 40 ? "Fair Match" : "Basic Match");

// ─── Template ────────────────────────────────────────────────────────────────

/** The wording of this email (admin: Message Templates → Application Acknowledgement); the defaults when not given */
export const CANDIDATE_CONFIRMATION_TEMPLATE = "careers.candidate-confirmation";

export const buildCandidateConfirmationEmail = (data: CandidateConfirmationData, copy: Record<string, string> = defaultCopy(CANDIDATE_CONFIRMATION_TEMPLATE)) => {
  const dir = assetDir();
  const used = new Map<string, string>(); // cid → file
  /** An <img> that points at an attached picture */
  const img = (cid: string, file: string, width: number, alt = "", style = "") => {
    used.set(cid, file);
    return `<img src="cid:${cid}" width="${width}" alt="${esc(alt)}" style="display:block;border:0;outline:none;text-decoration:none;width:${width}px;height:auto;${style}">`;
  };
  const icon = (name: string, size: number, style = "") => img(`i-${name}`, `icons/${name}.png`, size, "", style);

  const score = clamp(data.matchScore);
  const job = esc(data.jobTitle);
  const appId = esc(data.applicationId);
  const location = esc(data.location || "—");
  const when = esc(formatSubmittedAt(data.submittedAt));
  const supportEmail = data.supportEmail ?? process.env.CAREERS_SUPPORT_EMAIL ?? "info@ensis.in";
  const rows = BREAKDOWN_LABELS.map((label, i) => ({ label: data.breakdown?.[i]?.label ?? label, value: clamp(data.breakdown?.[i]?.value ?? 0) }));

  /** A line break that only applies on laptops (the design wraps its text at fixed places); phones wrap by themselves */
  const br = `<br class="d-br">`;

  // The editable wording: a new line is the design's laptop-only break (t) or a break everywhere (always)
  const vars = { candidate_name: data.candidateName, job_title: data.jobTitle, application_id: data.applicationId, location: data.location || "—", match_score: score, support_email: supportEmail };
  const t = (key: string, lineBreak = ` ${br}`) =>
    renderHtml(copy[key] ?? "", vars, { br: lineBreak, strong: `color:${NAVY}`, links: `color:${NAVY};font-weight:700;text-decoration:none` });
  const always = (key: string) => t(key, "<br>");
  const plainText = (key: string) => renderPlain(copy[key] ?? "", vars);
  const status = data.status ? esc(data.status) : t("status");

  const text = (size: number, color = INK, extra = "") => `font-family:${FONT};font-size:${pf(size)}px;color:${color};${extra}`;
  const heading = (size: number, color = NAVY) => `font-family:${FONT};font-size:${pf(size)}px;line-height:1.2;font-weight:700;color:${color};margin:0;`;
  const card = `border:1px solid ${LINE};border-radius:${f(16)}px;background:#ffffff;`;
  const gap = (h: number) => `<tr><td height="${f(h)}" style="height:${f(h)}px;line-height:${f(h)}px;font-size:1px">&nbsp;</td></tr>`;

  // ---- a row of the details card: icon · label · value
  const detail = (iconName: string, label: string, value: string, chip = false, last = false) => `
    <tr>
      <td style="padding:${f(3.2)}px ${f(6)}px ${f(3.2)}px ${f(14)}px;${last ? "" : `border-bottom:1px solid ${LINE};`}" width="${f(34)}" valign="middle">${icon(iconName, f(26))}</td>
      <td style="padding:${f(3.2)}px ${f(4)}px;${last ? "" : `border-bottom:1px solid ${LINE};`}${text(15, MUTED)}" valign="middle">${label}</td>
      <td style="padding:${f(1.5)}px ${f(8)}px ${f(1.5)}px ${f(2)}px;${last ? "" : `border-bottom:1px solid ${LINE};`}" valign="middle">${
        chip
          ? `<span style="display:inline-block;background:#f9eec9;border-radius:${f(8)}px;padding:${f(6)}px ${f(12)}px;${text(14, NAVY, "font-weight:700;")}">${value}</span>`
          : `<span style="${text(16, NAVY, "font-weight:700;")}">${value}</span>`
      }</td>
    </tr>`;

  // ---- a match-breakdown row: icon · label, then the bar and its percentage
  const bar = (value: number) => {
    const rest = 100 - value;
    // navy, easing into gold at the end of the filled part (a plain navy cell where gradients are not supported)
    const fill = value > 0 ? `<td width="${value}%" height="${f(13)}" bgcolor="#001f57" style="width:${value}%;height:${f(13)}px;line-height:${f(13)}px;font-size:1px;background-color:#001f57;background-image:linear-gradient(90deg,#001f57 0%,#001f57 58%,#dc9d18 100%)">&nbsp;</td>` : "";
    const empty = rest > 0 ? `<td width="${rest}%" height="${f(13)}" bgcolor="#e1e2e6" style="width:${rest}%;height:${f(13)}px;line-height:${f(13)}px;font-size:1px;background:#e1e2e6">&nbsp;</td>` : "";
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:separate;border-radius:${f(6)}px;overflow:hidden;background:#e1e2e6"><tr>${fill}${empty}</tr></table>`;
  };
  // ---- the score ring, drawn in code from the real score: gold then navy from 12 o'clock clockwise, grey for the rest.
  // The number and its label are live text. Where conic gradients are not supported the ring shows as a plain gold circle.
  const ringOuter = f(118);
  const ringInner = f(118 - 22);
  const gold = Math.round(score * 0.59 * 10) / 10;
  const ring = `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto"><tr>
      <td align="center" valign="middle" width="${ringOuter}" height="${ringOuter}" bgcolor="${score > 0 ? "#db9916" : "#dcdde2"}" style="width:${ringOuter}px;height:${ringOuter}px;border-radius:50%;background-color:${score > 0 ? "#db9916" : "#dcdde2"};background-image:conic-gradient(from 0deg,#db9916 0%,#db9916 ${gold}%,#06214a ${gold}%,#06214a ${score}%,#dcdde2 ${score}%,#dcdde2 100%)">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td align="center" valign="middle" width="${ringInner}" height="${ringInner}" bgcolor="#ffffff" style="width:${ringInner}px;height:${ringInner}px;border-radius:50%;background:#ffffff;${text(13, NAVY, "font-weight:700;line-height:1.05;text-align:center;")}">
            <div style="${text(score >= 100 ? 25 : 31, NAVY, "font-weight:700;line-height:1;")}">${score}%</div>
            <div style="${text(13, NAVY, "font-weight:700;line-height:1.08;margin-top:" + f(2) + "px;")}">${matchLabel(score).replace(" ", "<br>")}</div>
          </td>
        </tr></table>
      </td>
    </tr></table>`;

  const iconFor = ["b-briefcase", "b-grad", "b-users", "b-file", "b-chat", "b-target"];
  const metric = (i: number) => `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 ${f(11)}px 0">
      <tr>
        <td width="${f(36)}" valign="top" style="padding-top:${f(2)}px">${icon(iconFor[i], f(30))}</td>
        <td valign="top" style="${text(13.3, INK, "line-height:1.2;")}">${esc(rows[i].label)}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:${f(3)}px"><tr>
            <td valign="middle">${bar(rows[i].value)}</td>
            <td width="${f(52)}" align="right" valign="middle" style="${text(17, NAVY, "font-weight:700;")}">${rows[i].value}%</td>
          </tr></table>
        </td>
      </tr>
    </table>`;

  // ---- one "What happens next" step
  const step = (n: number, iconName: string, title: string, body: string, w: number) => `
    <td class="stack step" width="${f(w)}" valign="top" style="${card}padding:${f(8)}px ${f(8)}px ${f(8)}px ${f(11)}px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:${f(2)}px"><tr>
        <td valign="middle">${img(`n${n}`, `icons/n${n}.png`, f(34))}</td>
        <td width="${f(16)}">&nbsp;</td>
        <td valign="middle">${icon(iconName, f(40))}</td>
      </tr></table>
      <div style="${heading(17)}">${title}</div>
      <div style="${text(15, INK, "line-height:1.12;margin-top:" + f(3) + "px;")}">${body}</div>
    </td>`;
  const chevron = `<td class="hide-m" width="${f(34)}" align="center" valign="middle">${img("chevron", "icons/chevron.png", f(16))}</td>`;

  // ---- a bulleted line of "Important Information"
  const bullet = (html: string) => `
    <tr>
      <td width="${f(48)}" valign="top" style="padding:${f(3)}px 0 0 ${f(20)}px">${icon("bullet", f(14))}</td>
      <td style="${text(13.8, INK, "line-height:1.2;")}padding-bottom:${f(2.5)}px">${html}</td>
    </tr>`;

  // ---- one footer value
  const value = (iconName: string, html: string, first = false) => `
    <td class="foot-item" align="center" valign="top" style="${first ? "" : `border-left:1px solid ${LINE};`}padding:${f(2)}px ${f(4)}px">
      <div style="margin:0 auto ${f(8)}px auto;width:${f(58)}px">${icon(iconName, f(58))}</div>
      <div style="${text(14, INK, "line-height:1.15;")}">${html}</div>
    </td>`;

  const preheader = esc(plainText("preheader"));
  const bodyWidth = 700;
  const side = f(22); // space left and right of the cards
  void (bodyWidth - side * 2);

  const rawHtml = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
  <title>Your Application Has Been Successfully Submitted – Ensis</title>
  <!--[if mso]><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
  <style>@import url("https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap");</style>
  <style>
    body{margin:0;padding:0;width:100% !important;background:#ffffff;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
    table{border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0}
    img{-ms-interpolation-mode:bicubic}
    a{color:inherit}
    .m-only{display:none;max-height:0;overflow:hidden;mso-hide:all}
    @media only screen and (max-width:620px){
      .wrap{width:100% !important;min-width:0 !important}
      .d-only{display:none !important;max-height:0 !important;overflow:hidden !important}
      .m-only{display:block !important;max-height:none !important;overflow:visible !important}
      br.d-br{display:none !important}
      .nopad-m{padding-left:0 !important;padding-right:0 !important}
      /*MOBILE_FONTS*/
      .stack{display:block !important;width:100% !important;box-sizing:border-box}
      .hide-m{display:none !important}
      .nw-d{white-space:normal !important}
      .pad-m{padding-left:14px !important;padding-right:14px !important}
      .side-m{padding-left:12px !important;padding-right:12px !important}
      .quote-col{border-left:0 !important;border-top:1px solid ${LINE} !important;padding:14px 0 0 0 !important;margin-top:12px}
      .step{margin-bottom:10px}
      .gap-m{display:block !important;height:10px !important;line-height:10px !important;font-size:1px !important}
      .foot-item{display:inline-block !important;width:48% !important;border-left:0 !important;padding:10px 0 !important;vertical-align:top}
      .foot-wrap{display:block !important;width:100% !important;padding-left:0 !important;padding-right:0 !important}
      .metrics-col{border-left:0 !important;padding-left:0 !important}
      .img-fluid{width:100% !important;height:auto !important}
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#ffffff">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all">${preheader}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff"><tr><td align="center" style="padding:0">
  <table role="presentation" class="wrap" width="${bodyWidth}" cellpadding="0" cellspacing="0" border="0" style="width:${bodyWidth}px;max-width:100%;background:#ffffff;font-family:${FONT};color:${INK}">

    <!-- Banner: logo, title and the photo (laptop), then the same in two pieces (phone) -->
    <tr><td style="padding:0;line-height:0;font-size:0">
      <div class="d-only">${img("hdr-d", "header.jpg", bodyWidth, "Ensis – Your Application Has Been Successfully Submitted! Thank you for choosing Ensis. Together, we serve families with care, compassion and dignity.", "width:100%;max-width:" + bodyWidth + "px;")}</div>
      <div class="m-only">
        ${img("hdr-m1", "header-m1.jpg", 590, "Ensis – Your Application Has Been Successfully Submitted!", "width:100%;")}
        ${img("hdr-m2", "header-m2.jpg", 454, "Service Beyond Goodbye", "width:100%;margin-top:-1px;")}
      </div>
    </td></tr>

    <tr><td class="side-m" style="padding:0 ${side}px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">

      ${gap(1)}
      <!-- Dear {name} + quote -->
      <tr><td style="${card}padding:${f(13)}px ${f(20)}px ${f(13)}px ${f(24)}px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td class="stack" valign="top">
            <div style="${heading(28)}line-height:1.05">${t("greeting")}</div>
            <div style="${heading(24, GOLD_TEXT)}line-height:1.0">${t("salutation")}</div>
            <div style="${text(17.4, INK, "line-height:1.17;margin-top:" + f(1) + "px;")}">${t("intro")}</div>
          </td>
          <td class="stack quote-col" width="${f(226)}" valign="middle" style="border-left:1px solid ${LINE};padding-left:${f(20)}px">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td valign="top" style="font-family:Georgia,'Times New Roman',serif;font-size:${f(66)}px;line-height:${f(56)}px;font-weight:700;color:${GOLD};padding-right:${f(10)}px">&ldquo;</td>
              <td valign="top" style="${heading(19.5)}line-height:1.2;padding-top:${f(2)}px">${always("quote")}
                <div style="width:${f(98)}px;height:${f(3)}px;line-height:${f(3)}px;font-size:1px;background:${GOLD};margin-top:${f(8)}px">&nbsp;</div>
              </td>
            </tr></table>
          </td>
        </tr></table>
      </td></tr>

      ${gap(8)}
      <!-- Your Application Details -->
      <tr><td style="${card}padding:${f(7)}px ${f(12)}px ${f(9)}px ${f(12)}px">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 ${f(4)}px 0"><tr>
          <td valign="middle">${icon("c-doc", f(38))}</td>
          <td width="${f(14)}">&nbsp;</td>
          <td valign="middle" style="${heading(23)}">${t("detailsTitle")}</td>
        </tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td class="stack nopad-m" width="50%" valign="top" style="padding-right:${f(8)}px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${LINE};border-radius:${f(10)}px;border-collapse:separate">
              ${detail("d-mail", t("labelApplicationId"), appId)}
              ${detail("d-briefcase", t("labelPosition"), job)}
              ${detail("d-pin", t("labelLocation"), location, false, true)}
            </table>
          </td>
          <td class="gap-m" style="display:none"></td>
          <td class="stack nopad-m" width="50%" valign="top" style="padding-left:${f(8)}px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${LINE};border-radius:${f(10)}px;border-collapse:separate">
              ${detail("d-calendar", t("labelDate"), when)}
              ${detail("d-users", t("labelMatch"), `${score}%`)}
              ${detail("d-clock", t("labelStatus"), status, true, true)}
            </table>
          </td>
        </tr></table>
      </td></tr>

      ${gap(10)}
      <!-- AI Screening Result + Match Breakdown -->
      <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td class="stack" width="${f(370)}" valign="top" style="width:${f(370)}px;${card}padding:${f(7)}px ${f(10)}px ${f(8)}px ${f(12)}px">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td valign="top">${icon("c-chart", f(32))}</td>
              <td width="${f(10)}">&nbsp;</td>
              <td valign="top"><div style="${heading(18)}">${t("screeningTitle")}</div>
                <div style="${text(11.5, INK, "line-height:1.25;margin-top:" + f(2) + "px;")}">${t("screeningText")}</div></td>
            </tr></table>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:${f(22)}px"><tr>
              <td class="stack" width="${f(122)}" valign="top" align="center" style="width:${f(122)}px">${ring}</td>
              <td class="stack" width="${f(6)}" style="width:${f(6)}px;font-size:1px">&nbsp;</td>
              <td class="stack" valign="top">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#fef6e5;border-radius:${f(12)}px;border-collapse:separate"><tr><td valign="top" style="padding:${f(10)}px ${f(12)}px ${f(8)}px ${f(12)}px;width:100%">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                    <td valign="middle">${icon("check-circle", f(22))}</td>
                    <td width="${f(7)}">&nbsp;</td>
                    <td valign="middle" style="${heading(15)}">${data.eligible ? t("eligibleTitle") : t("reviewTitle")}</td>
                  </tr></table>
                  <div style="${text(17, INK, "line-height:1.45;margin-top:" + f(5) + "px;width:100%;display:block;")}">${
                    !data.eligible
                      ? `The candidate&rsquo;s profile needs a closer look against the job requirements based on skills, experience and qualifications. Please review the CV.`
                      : `The candidate&rsquo;s profile matches well with the job requirements based on skills, experience and qualifications stated in the CV.`
                  }</div>
                </td></tr></table>
              </td>
            </tr></table>
          </td>
          <td class="gap-m" width="${f(14)}" style="width:${f(14)}px;font-size:1px">&nbsp;</td>
          <td class="stack" valign="top" style="${card}padding:${f(9)}px ${f(14)}px ${f(2)}px ${f(14)}px">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td valign="top">${icon("c-crown", f(40))}</td>
              <td width="${f(12)}">&nbsp;</td>
              <td valign="top"><div style="${heading(23)}">${t("breakdownTitle")}</div>
                <div style="${text(13.2, INK, "line-height:1.25;margin-top:" + f(2) + "px;")}">${t("breakdownText")}</div></td>
            </tr></table>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:${f(10)}px"><tr>
              <td class="stack nopad-m" width="50%" valign="top" style="padding-right:${f(10)}px">${metric(0)}${metric(1)}${metric(2)}</td>
              <td class="stack metrics-col" width="50%" valign="top" style="border-left:1px solid ${LINE};padding-left:${f(14)}px">${metric(3)}${metric(4)}${metric(5)}</td>
            </tr></table>
          </td>
        </tr></table>
      </td></tr>

      ${gap(6)}
      <!-- Disclaimer -->
      <tr><td style="${card}padding:${f(7)}px ${f(16)}px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td width="${f(48)}" valign="middle">${icon("info-gold", f(32))}</td>
          <td valign="middle" style="${text(14.5, INK, "line-height:1.25;")}">${t("disclaimer")}</td>
        </tr></table>
      </td></tr>

      ${gap(9)}
      <!-- What Happens Next? -->
      <tr><td>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td valign="middle">${icon("gear", f(34))}</td>
          <td width="${f(14)}">&nbsp;</td>
          <td valign="middle" style="${heading(22.5)}">${t("nextTitle")}</td>
        </tr></table>
      </td></tr>
      ${gap(8)}
      <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          ${step(1, "s-file", t("step1Title"), t("step1Text"), 228)}
          ${chevron}
          ${step(2, "s-users", t("step2Title"), t("step2Text"), 212)}
          ${chevron}
          ${step(3, "s-cal", t("step3Title"), t("step3Text"), 213)}
          ${chevron}
          ${step(4, "s-mail", t("step4Title"), t("step4Text"), 228)}
        </tr></table>
      </td></tr>

      ${gap(8)}
      <!-- Important Information + Need Any Assistance? -->
      <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td class="stack" width="${f(546)}" valign="top" style="width:${f(546)}px;${card}padding:${f(8)}px ${f(14)}px ${f(5)}px ${f(14)}px">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:${f(3)}px"><tr>
              <td valign="middle">${icon("info-gold", f(30))}</td>
              <td width="${f(14)}">&nbsp;</td>
              <td valign="middle" style="${heading(22.4)}">${t("infoTitle")}</td>
            </tr></table>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%">
              ${bullet(t("info1"))}
              ${bullet(t("info2"))}
              ${bullet(t("info3"))}
              ${bullet(t("info4"))}
            </table>
          </td>
          <td class="gap-m" width="${f(16)}" style="width:${f(16)}px;font-size:1px">&nbsp;</td>
          <td class="stack" valign="top" style="${card}padding:${f(12)}px ${f(16)}px ${f(12)}px ${f(14)}px">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td valign="middle">${icon("c-headset", f(40))}</td>
              <td width="${f(18)}">&nbsp;</td>
              <td valign="middle" style="${heading(22)}">${t("helpTitle")}</td>
            </tr></table>
            <div style="${text(16.4, INK, "line-height:1.25;margin-top:" + f(8) + "px;")}">${t("helpText")}</div>
          </td>
        </tr></table>
      </td></tr>

      ${gap(8)}
      <!-- Sign-off + four values -->
      <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td class="stack" width="${f(470)}" valign="top" style="width:${f(470)}px;padding:${f(2)}px ${f(10)}px 0 ${f(2)}px">
            <div style="${text(16.7, NAVY, "line-height:1.3;")}"><span class="nw-d" style="white-space:nowrap">${t("closing")}</span></div>
            <div style="${text(15.7, INK, "line-height:1.3;margin-top:" + f(10) + "px;")}">${t("regards")}</div>
            <div style="${heading(18)}line-height:1.3">${always("signature")}</div>
            <div style="width:${f(168)}px;height:${f(3)}px;line-height:${f(3)}px;font-size:1px;background:${GOLD};margin-top:${f(6)}px">&nbsp;</div>
          </td>
          <td class="stack foot-wrap" valign="top" style="padding-left:${f(0)}px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
              ${value("f-shield", always("value1"), true)}
              ${value("f-hand", always("value2"))}
              ${value("f-people", always("value3"))}
              ${value("f-gear", always("value4"))}
            </tr></table>
          </td>
        </tr></table>
      </td></tr>
      ${gap(26)}
      <!-- Bottom bar -->
      <tr><td height="${f(5)}" bgcolor="${GOLD}" style="height:${f(5)}px;line-height:${f(5)}px;font-size:1px;background:${GOLD}">&nbsp;</td></tr>
      <tr><td height="${f(34)}" bgcolor="#002058" style="height:${f(34)}px;line-height:${f(34)}px;font-size:1px;background:#002058">&nbsp;</td></tr>
    </table>
    </td></tr>
  </table>
  </td></tr></table>
</body>
</html>`;

  // Phones: the 700px design's small text is too small to read, so every font size gets a larger phone size (a class per size)
  const sizes = new Set<number>();
  const html = rawHtml.replace(/<([a-z][a-z0-9]*)\b([^>]*)>/gi, (tag, _name: string, attrs: string) => {
    const m = /style="[^"]*?font-size:([\d.]+)px/i.exec(attrs);
    if (!m) return tag;
    const key = Math.round(parseFloat(m[1]) * 10);
    sizes.add(key);
    const cls = `fs${key}`;
    return /\bclass="/i.test(attrs) ? tag.replace(/\bclass="/i, `class="${cls} `) : tag.replace(/^<([a-z][a-z0-9]*)/i, `<$1 class="${cls}"`);
  }).replace(
    "/*MOBILE_FONTS*/",
    [...sizes]
      .map((k) => `.fs${k}{font-size:${Math.round(Math.min(24, Math.max(12.5, (k / 10) * 1.22)) * 2) / 2}px !important}`)
      .join("\n      "),
  );

  const plain = [
    "Your Application Has Been Successfully Submitted!",
    "",
    plainText("greeting"),
    plainText("salutation"),
    "",
    plainText("intro"),
    "",
    plainText("detailsTitle").toUpperCase(),
    `${plainText("labelApplicationId")}: ${data.applicationId}`,
    `${plainText("labelPosition")}: ${data.jobTitle}`,
    `${plainText("labelLocation")}: ${data.location}`,
    `${plainText("labelDate")}: ${formatSubmittedAt(data.submittedAt)}`,
    `${plainText("labelMatch")}: ${score}%`,
    `${plainText("labelStatus")}: ${data.status ?? plainText("status")}`,
    "",
    plainText("screeningTitle").toUpperCase(),
    `${score}% ${matchLabel(score)}`,
    ...rows.map((r) => `- ${r.label}: ${r.value}%`),
    plainText("disclaimer"),
    "",
    plainText("nextTitle").toUpperCase(),
    ...[1, 2, 3, 4].map((n) => `${n}. ${plainText(`step${n}Title`)} – ${plainText(`step${n}Text`)}`),
    "",
    ...[1, 2, 3, 4].map((n) => `- ${plainText(`info${n}`)}`),
    "",
    `${plainText("helpTitle")} ${plainText("helpText")}`,
    "",
    plainText("closing"),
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

  return {
    subject: plainText("subject"),
    html,
    text: plain,
    attachments,
  };
};
