import fs from "fs";
import path from "path";
import { buildDonationAdminEmail } from "./donationEmails";
import { esc, formatSubmittedAt, type EmailAttachment } from "./candidateApplicationEmail";

/**
 * "New Visitor Registration" email sent to the team when a visitor submits a booking / request form on a service page.
 *
 * An exact copy of the approved design (a 978px wide artwork) rebuilt as a table layout with inline styles, so it renders the
 * same in Gmail, Outlook, Apple Mail and phone mail apps. Only two pictures are used (the logo banner and the family photo,
 * attached to the email as cid: images); every word, the details table, the buttons and the footer are live text.
 *
 * Laptop / tablet: the 700px design. Phones (max-width 620px): the photo drops under the heading, the details table stacks
 * (label above value), the two buttons stack and the text gets larger.
 * Font: Poppins like the website (mail apps that do not load web fonts show Arial).
 *
 * Pictures: backend/assets/email/visitor (header.jpg, hero.jpg).
 */

/** Design px (the artwork is 978 wide inside its frame) → email px (700 wide) */
const K = 700 / 978;
const f = (n: number) => Math.round(n * K * 2) / 2;

const INK = "#081855";
const BLUE = "#0b0bb0";
const BLUE_SOFT = "#1212a4";
const GREEN = "#12875f";
const GREEN_BTN = "#019364";
const FRAME = "#a6abbd";
const FONT = "'Poppins','Helvetica Neue',Helvetica,Arial,sans-serif";

const ASSET_DIRS = [
  path.resolve(process.cwd(), "assets/email/visitor"),
  path.resolve(__dirname, "../../../assets/email/visitor"),
  path.resolve(__dirname, "../../../../assets/email/visitor"),
];
const assetDir = () => ASSET_DIRS.find((p) => fs.existsSync(p)) ?? ASSET_DIRS[0];

/** The family photo beside the heading, in one piece (hero-m.jpg is 584 × 270); the heading sits in the white to its left */
const HERO_W = 398;
const HERO_H = Math.round((HERO_W * 270) / 584);

export interface VisitorRegistrationData {
  /** e.g. "MV-FA-2026-000123" */
  registrationNumber: string;
  /** The form's heading, e.g. "Book Family Assistance & Coordination" */
  service: string;
  name: string;
  phone: string;
  email?: string;
  details?: string;
  /** The form's other answers, as shown on the form */
  fields?: { label: string; value: string }[];
  submittedAt: Date;
  /** Admin panel link used by "View Registration in CRM" */
  crmUrl?: string;
  contact?: { phone?: string; email?: string; website?: string };
}

/** "Request a Quotation" → "Quotation Request" */
export const serviceTitle = (service: string) => service.replace(/^\s*(book|request|enquire(?: about| for)?|enquiry for)\s+/i, "").trim() || service;

/** "MV-FA-2026-000123": letters from the service page (/services/family-assistance → FA), the year and the running number */
export const registrationNumber = (page: string, service: string, year: number, seq: number) => {
  const words = (page.split("/").filter(Boolean).pop() || serviceTitle(service)).split(/[^A-Za-z0-9]+/).filter(Boolean);
  const code = (words.slice(0, 2).map((w) => w[0]).join("") || "SV").toUpperCase();
  return `MV-${code}-${year}-${String(seq).padStart(6, "0")}`;
};

type Row = { label: string; value: string; green?: boolean };

/** The form's answers in the order of the design; answers the design has no row for follow before "Additional Details". */
export const visitorRows = (d: VisitorRegistrationData): Row[] => {
  const fields = (d.fields ?? []).filter((x) => x.label && x.value);
  const take = (re: RegExp) => {
    const i = fields.findIndex((x) => re.test(x.label));
    return i >= 0 ? fields.splice(i, 1)[0].value : "";
  };
  const isContact = /contact/i.test(d.service);
  const isDonation = /donation/i.test(d.service);
  const requirement = take(/requirement|package|plan|type of service|service type|^service\b/i) || (isContact || isDonation ? "" : serviceTitle(d.service));
  const location = take(/location|city|area|address/i);
  const date = take(/date/i);
  const time = take(/time/i);
  const isPreBooking = /pre-booking/i.test(d.service);
  return [
    { label: isDonation ? "Receipt Number" : "Registration Number", value: d.registrationNumber, green: true },
    { label: isDonation ? "Donor Name" : "Visitor Name", value: d.name },
    { label: "Mobile Number", value: d.phone },
    ...(d.email ? [{ label: "Email Address", value: d.email }] : []),
    ...(requirement ? [{ label: "Service Requirement", value: requirement }] : []),
    ...(location ? [{ label: "Location (City / Area)", value: location }] : []),
    ...(date ? [{ label: "Preferred Service Date", value: date }] : []),
    ...(time ? [{ label: isPreBooking ? "Preferred Time to Connect" : "Preferred Service Time", value: time }] : []),
    ...fields.map((x) => ({ label: x.label, value: x.value })),
    ...(d.details ? [{ label: "Additional Details", value: d.details }] : []),
  ];
};

export const buildVisitorRegistrationEmail = (data: VisitorRegistrationData) => {
  if (/^Ensis donation\b/i.test(data.service)) {
    return buildDonationAdminEmail(data);
  }
  const dir = assetDir();
  const used = new Map<string, string>();
  const img = (cid: string, file: string, width: number, alt = "", style = "") => {
    used.set(cid, file);
    return `<img src="cid:${cid}" width="${width}" alt="${esc(alt)}" style="display:block;border:0;outline:none;text-decoration:none;width:${width}px;height:auto;${style}">`;
  };

  const rows = visitorRows(data);
  const isPreBooking = /pre-booking/i.test(data.service);
  const isContact = /contact/i.test(data.service);
  const isDonation = /donation/i.test(data.service);
  const hasSchedule = !isPreBooking && !isContact && !isDonation && rows.some((r) => /preferred service (date|time)/i.test(r.label));
  const service = serviceTitle(data.service);
  const name = data.name;
  const phoneDigits = data.phone.replace(/[^\d+]/g, "");
  const contact = {
    phone: data.contact?.phone ?? process.env.CONTACT_PHONE ?? "+91 9654900525",
    email: data.contact?.email ?? process.env.CONTACT_EMAIL ?? "info@ensis.in",
    website: data.contact?.website ?? process.env.CONTACT_WEBSITE ?? "www.ensis.in",
  };
  const crmUrl =
    data.crmUrl ??
    `${(process.env.ADMIN_URL || "https://admin.ensis.in").replace(/\/+$/, "")}/${
      isDonation ? "donations" : isPreBooking ? "pre-booking-messages" : isContact ? "contact-us" : "services-enquiry"
    }`;
  const received = formatSubmittedAt(data.submittedAt);

  const text = (size: number, color: string, weight = 400, extra = "") =>
    `font-family:${FONT};font-size:${f(size)}px;font-weight:${weight};color:${color};line-height:1.25;${extra}`;
  const gap = (h: number) => `<tr><td height="${f(h)}" style="height:${f(h)}px;line-height:${f(h)}px;font-size:1px">&nbsp;</td></tr>`;
  const br = `<br class="d-br">`;

  // ---- details table
  const detailRow = (r: Row, i: number) => {
    const line = i < rows.length - 1 ? `border-bottom:1px solid #d9dfec;` : "";
    const isLong = r.value.length > 44 || r.value.includes("\n");
    const vAlign = isLong ? "top" : "middle";
    const padTopBottom = isLong ? f(6) : f(3.2);
    const valueHtml = esc(r.value).replace(/\r\n|\r|\n/g, "<br>");
    return `
      <tr>
        <td class="stack lab" width="${f(295)}" valign="${vAlign}" style="width:${f(295)}px;padding:${padTopBottom}px 0 ${f(isLong ? 8 : 3.2)}px ${f(25.6)}px;${line}${text(20.6, BLUE, 600)}">${esc(r.label)}</td>
        <td class="hide-m" width="${f(55)}" valign="${vAlign}" style="width:${f(55)}px;padding:${padTopBottom}px 0 0 ${f(6)}px;${line}${text(21, BLUE, 700)}">:</td>
        <td class="stack val" valign="${vAlign}" style="padding:${padTopBottom}px ${f(20)}px ${padTopBottom}px 0;${line}${
          r.green ? text(21, "#12905f", 600) : text(19.5, "#111111", 400, `line-height:${isLong ? "1.35" : "1.2"};`)
        }word-break:break-word">${valueHtml}</td>
      </tr>`;
  };

  const eyebrowText = isDonation
    ? "INTERNAL EMAIL &bull; NEW DONATION"
    : isContact
      ? "INTERNAL EMAIL &bull; NEW CONTACT ENQUIRY"
      : isPreBooking
        ? "INTERNAL EMAIL &bull; NEW PRE-BOOKING"
        : "INTERNAL EMAIL &bull; NEW SERVICE REGISTRATION";
  const eyebrow = `<div style="${text(18.8, GREEN, 700, `line-height:${f(22)}px;letter-spacing:0;`)}"><span class="nowrap-d" style="white-space:nowrap">${eyebrowText}</span></div>`;
  const titleText = isDonation
    ? "New Donation Received"
    : isContact
      ? "New Contact Enquiry"
      : isPreBooking
        ? "New Pre-Booking Registration"
        : "New Service Registration";
  const emailSubject = isDonation || isContact || isPreBooking
    ? `${titleText} – ${data.registrationNumber} – ${name}`
    : `New ${service} Registration – ${data.registrationNumber} – ${name}`;
  const title = `<div style="${text(32.4, INK, 700, `line-height:${f(46)}px;margin-top:${f(31)}px;`)}"><span class="nowrap-d" style="white-space:nowrap">${titleText}</span></div>`;
  const serviceLine = `<div style="${text(17.7, INK, 600, `line-height:${f(28)}px;margin-top:${f(7)}px;`)}">${isDonation ? "Contribution" : isContact ? "Subject / Service" : "Service"}: ${esc(service)}</div>`;
  const dear = `<div style="${text(27.1, INK, 700, `line-height:${f(37.2)}px;margin-top:${f(84)}px;`)}">Dear Team,</div>`;

  const preheader = esc(
    isDonation
      ? `New donation ${data.registrationNumber}: ${name} – ${service}`
      : isContact
        ? `New contact enquiry ${data.registrationNumber}: ${name} – ${service}`
        : isPreBooking
          ? `New pre-booking registration ${data.registrationNumber}: ${name} – ${service}`
          : `New visitor registration ${data.registrationNumber}: ${name} – ${service}`
  );
  // Buttons: the colour sits on the table cell (Outlook ignores a background on a link), the link fills the cell
  const callBtn = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${GREEN_BTN}" style="background:${GREEN_BTN};border-radius:${f(8)}px;"><a href="tel:${esc(phoneDigits)}" style="display:block;text-align:center;text-decoration:none;${text(26.8, "#ffffff", 600, `line-height:${f(57)}px;`)}">${isDonation ? "Call Donor" : "Call Visitor"}</a></td></tr></table>`;
  const emailBtn = data.email
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#ffffff" style="background:#ffffff;border:2px solid #1a2780;border-radius:${f(8)}px;"><a href="mailto:${esc(data.email)}?subject=${encodeURIComponent(`Regarding your ${isDonation ? "donation" : isContact ? "enquiry" : isPreBooking ? "pre-booking" : "registration"} ${data.registrationNumber} – Ensis`)}" style="display:block;text-align:center;text-decoration:none;${text(26, "#00063a", 700, `line-height:${f(53)}px;`)}">${isDonation ? "Email Donor" : "Email Visitor"}</a></td></tr></table>`
    : "";

  const rawHtml = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>${esc(titleText)} – Ensis</title>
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
      .nowrap-d{white-space:normal !important}
      /*MOBILE_FONTS*/
      .d-only{display:none !important}
      .m-only{display:block !important;max-height:none !important;overflow:visible !important}
      .stack{display:block !important;width:100% !important;box-sizing:border-box}
      .hide-m{display:none !important}
      .side-m{padding-left:14px !important;padding-right:14px !important}
      .lab{padding:10px 14px 0 14px !important;border-bottom:0 !important}
      .val{padding:2px 14px 10px 14px !important}
      .btn-cell{padding:0 0 10px 0 !important}
      .btn-cell a{padding:12px 0 !important}
      .btns,.btns tbody,.btns tr{display:block !important;width:100% !important}
      .foot-i{display:block !important;padding:4px 0 !important}
      .foot-s{display:none !important}
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#ffffff">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all">${preheader}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff"><tr><td align="center" style="padding:0">
  <!--[if mso]><table role="presentation" width="700" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
  <table role="presentation" class="wrap" width="700" cellpadding="0" cellspacing="0" border="0" style="width:700px;max-width:100%;background:#ffffff;font-family:${FONT};color:${INK}">

    <!-- Logo banner -->
    <tr><td style="padding:0;line-height:0;font-size:0">${img("v-header", "header.jpg", 700, "Ensis", "width:100%;max-width:700px;")}</td></tr>

    <tr><td style="padding:0;border-left:1px solid ${FRAME};border-right:1px solid ${FRAME}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">

      <!-- Heading and "Dear Team," beside one whole family photo (the photo fades into the white on its left); on a phone
           the photo sits under the heading instead. -->
      <tr><td class="d-only" style="padding:0">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td valign="top" width="${700 - 2 - HERO_W}" style="width:${700 - 2 - HERO_W}px;padding:0 0 0 ${f(37.2)}px">
              <table role="presentation" width="100%" height="${HERO_H + f(10)}" cellpadding="0" cellspacing="0" border="0" style="height:${HERO_H + f(10)}px">
                <tr><td valign="top" style="padding:${f(33.5)}px 0 0 0">${eyebrow}${title}${serviceLine}</td></tr>
                <tr><td valign="bottom" style="padding:0">${dear.replace(`margin-top:${f(84)}px`, "margin-top:0")}</td></tr>
              </table>
            </td>
            <td valign="top" width="${HERO_W}" style="width:${HERO_W}px;padding:${f(10)}px 0 0 0;line-height:0;font-size:0">${img("v-hero-m", "hero-m.jpg", HERO_W, "Our team assisting a family", "width:100%;max-width:" + HERO_W + "px;margin-left:auto;")}</td>
          </tr>
        </table>
      </td></tr>
      <tr><td class="m-only" style="display:none;max-height:0;overflow:hidden;mso-hide:all;padding:0">
        <div class="side-m" style="padding:${f(30)}px ${f(38)}px 0 ${f(37.2)}px">${eyebrow}${title}${serviceLine}</div>
        <div style="padding:${f(14)}px 0 0 0;line-height:0;font-size:0">${img("v-hero-m", "hero-m.jpg", f(584), "Our team assisting a family", "width:100%;max-width:" + f(584) + "px;margin-left:auto;")}</div>
        <div class="side-m" style="padding:0 ${f(38)}px 0 ${f(37.2)}px">${dear.replace(`margin-top:${f(84)}px`, "margin-top:0")}</div>
      </td></tr>

      <tr><td class="side-m" style="padding:${f(4)}px ${f(12)}px 0 ${f(37.2)}px">
        <div style="${text(19.2, "#000000", 400, `line-height:${f(27)}px;`)}">${
          isDonation
            ? `${esc(name)} has completed a contribution through the website donate page. Below are the verified payment and donor details.`
            : `${esc(name)} has submitted the website ${isContact ? "contact form" : isPreBooking ? "pre-booking form" : "registration form"}. Please contact the visitor using the ${br}details below to understand and assist with the requirement.`
        }</div>
      </td></tr>
      ${gap(30)}

      <!-- Visitor Contact & Requirement -->
      <tr><td class="side-m" style="padding:0 ${f(38)}px 0 ${f(37.2)}px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #aab6d2;border-radius:${f(8)}px;border-collapse:separate;background:#edf2fa">
          <tr><td style="padding:${f(8)}px ${f(20)}px ${f(6)}px ${f(18)}px;background:#dee6f3;border-radius:${f(8)}px ${f(8)}px 0 0">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
              <td valign="middle" style="${text(26.3, BLUE, 600, `line-height:${f(34)}px;`)}">${isDonation ? "Donation &amp; Donor Details" : isContact ? "Visitor Contact &amp; Details" : isPreBooking ? "Pre-Booking Contact &amp; Requirement" : "Visitor Contact &amp; Requirement"}</td>
              <td class="hide-m" align="right" valign="middle" style="${text(17.5, "#0a0a14", 400, "white-space:nowrap;")}">${esc(received)}</td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:${f(2)}px 0 ${f(2)}px 0">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows.map(detailRow).join("")}</table>
          </td></tr>
        </table>
      </td></tr>
      ${gap(24)}

      <!-- Action Required -->
      <tr><td class="side-m" style="padding:0 ${f(27)}px 0 ${f(27)}px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;background:#dcf5f1;border-radius:${f(12)}px"><tr>
          <td width="${f(18)}" style="width:${f(18)}px">&nbsp;</td>
          <td width="${f(7)}" valign="middle" style="width:${f(7)}px;padding:0;font-size:1px;line-height:1px"><div style="width:${f(7)}px;height:${f(60)}px;background:#08a475;border-radius:${f(4)}px;font-size:1px;line-height:1px">&nbsp;</div></td>
          <td style="padding:${f(9)}px ${f(14)}px ${f(14)}px ${f(18)}px">
            <div style="${text(29.4, "#108860", 600, `line-height:${f(38)}px;`)}">Action Required</div>
            <div style="${text(20.5, "#111111", 400, `line-height:${f(28)}px;margin-top:${f(3)}px;`)}">${
              isDonation
                ? "Verify the payment in Razorpay / Donations CRM and reach out to the donor if follow-up is needed."
                : "Call the visitor, understand the requirement and update the contact status in CRM."
            }</div>
          </td>
        </tr></table>
      </td></tr>
      ${gap(37)}

      <!-- Buttons -->
      <tr><td class="side-m" align="center" style="padding:0 ${f(38)}px">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" class="btns"><tr>
          <td class="stack btn-cell" width="${f(322)}" style="width:${f(322)}px">${callBtn}</td>
          ${emailBtn ? `<td class="hide-m" width="${f(29)}" style="width:${f(29)}px;font-size:1px">&nbsp;</td><td class="stack btn-cell" width="${f(322)}" style="width:${f(322)}px">${emailBtn}</td>` : ""}
        </tr></table>
      </td></tr>
      ${gap(23)}
      <tr><td align="center" style="padding:0 ${f(38)}px">
        <a href="${esc(crmUrl)}" style="${text(22.6, "#12129e", 500, "text-decoration:underline;")}">${isDonation ? "View Donation in CRM" : isContact ? "View Message in CRM" : isPreBooking ? "View Pre-Booking in CRM" : "View Registration in CRM"}</a>
      </td></tr>
      ${gap(26)}

      <!-- Note -->
      ${
        hasSchedule
          ? `<tr><td class="side-m" style="padding:0 ${f(38)}px 0 ${f(37.2)}px">
        <div style="background:#dee5f5;border-radius:${f(8)}px;padding:${f(9)}px ${f(10)}px;text-align:center;${text(18.2, BLUE_SOFT, 400, `line-height:${f(22)}px;`)}">Preferred service date and time are not callback preferences.</div>
      </td></tr>
      ${gap(18)}`
          : ""
      }
      <tr><td align="center" class="side-m" style="padding:0 ${f(38)}px">
        <div style="${text(19.2, "#1212a4", 400, `line-height:${f(24)}px;`)}">Automated website notification &bull; Internal use only</div>
      </td></tr>
      ${gap(30)}
    </table>
    </td></tr>

    <!-- Footer -->
    <tr><td bgcolor="#002657" align="center" style="background:#002657;padding:${f(18)}px ${f(10)}px ${f(17)}px ${f(10)}px">
      <div style="${text(18.3, "#ffffff", 400, `line-height:${f(28)}px;`)}">
        <a class="foot-i" href="tel:${esc(contact.phone.replace(/[^\d+]/g, ""))}" style="color:#ffffff;text-decoration:none">${esc(contact.phone)}</a>
        <span class="foot-s" style="padding:0 ${f(18)}px">&nbsp;|&nbsp;</span>
        <a class="foot-i" href="mailto:${esc(contact.email)}" style="color:#ffffff;text-decoration:none">${esc(contact.email)}</a>
        <span class="foot-s" style="padding:0 ${f(18)}px">&nbsp;|&nbsp;</span>
        <a class="foot-i" href="https://${esc(contact.website.replace(/^https?:\/\//i, ""))}" style="color:#ffffff;text-decoration:none">${esc(contact.website)}</a>
      </div>
      <div style="${text(18.3, "#ffffff", 400, `line-height:${f(26)}px;margin-top:${f(6)}px;`)}">Ayurvedic &amp; Panchkarma Infrastructure</div>
    </td></tr>
  </table>
  <!--[if mso]></td></tr></table><![endif]-->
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
      [...sizes].map((k) => `.fs${k}{font-size:${Math.round(Math.min(26, Math.max(14, (k / 10) * 1.3)) * 2) / 2}px !important;line-height:1.3 !important}`).join("\n      "),
    );

  const plain = [
    titleText,
    `${isDonation ? "Contribution" : isContact ? "Subject / Service" : "Service"}: ${service}`,
    "",
    "Dear Team,",
    isDonation
      ? `${name} has completed a donation through the website. Below are the verified payment and donor details.`
      : `${name} has submitted the website ${isContact ? "contact" : isPreBooking ? "pre-booking" : "registration"} form. Please contact the visitor using the details below to understand and assist with the requirement.`,
    "",
    ...rows.map((r) => `${r.label}: ${r.value}`),
    `Received: ${received}`,
    "",
    "ACTION REQUIRED",
    isDonation
      ? "Verify the payment in Razorpay / Donations CRM and follow up with the donor if needed."
      : "Call the visitor, understand the requirement and update the contact status in CRM.",
    `${isDonation ? "View Donation in CRM" : isContact ? "View Message in CRM" : isPreBooking ? "View Pre-Booking in CRM" : "View Registration in CRM"}: ${crmUrl}`,
    ...(hasSchedule ? ["", "Preferred service date and time are not callback preferences."] : []),
    "",
    "Automated website notification - Internal use only",
    `${contact.phone} | ${contact.email} | ${contact.website}`,
    "Ayurvedic &amp; Panchkarma Infrastructure",
  ].join("\n");

  const attachments: EmailAttachment[] = [...used.entries()].map(([cid, file]) => ({
    filename: path.basename(file),
    path: path.join(dir, file),
    cid,
    contentDisposition: "inline",
  }));

  return {
    subject: emailSubject,
    html,
    text: plain,
    attachments,
  };
};
