import fs from "fs";
import path from "path";
import { esc, formatSubmittedAt, type EmailAttachment } from "./candidateApplicationEmail";
import { serviceTitle, visitorRows, type VisitorRegistrationData } from "./visitorRegistrationEmail";
import { buildDonationUserEmail } from "./donationEmails";

/**
 * "Registration Received" email sent to the visitor after they submit a booking / request form on a service page.
 *
 * An exact copy of the approved design (a 978px wide artwork) rebuilt as a table layout with inline styles, so it renders the
 * same in Gmail, Outlook, Apple Mail and phone mail apps. Only the logo banner and the family photo are pictures (attached to
 * the email as cid: images); all words, the details table and the button are live text. The pictures are shared with the team's
 * "New Visitor Registration" email (backend/assets/email/visitor).
 *
 * Laptop / tablet: the 700px design. Phones (max-width 620px): the photo drops under the heading, the details table stacks
 * (label above value) and the text gets larger. Outlook desktop shows the laptop design (it ignores media queries).
 * Font: Poppins like the website (mail apps that do not load web fonts show Arial).
 */

/** Design px (the artwork is 978 wide inside its frame) → email px (700 wide) */
const K = 700 / 978;
const f = (n: number) => Math.round(n * K * 2) / 2;

const INK = "#081855";
const BLUE = "#0b0bb0";
const GREEN = "#12875f";
const GREEN_BTN = "#019064";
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

export const buildVisitorConfirmationEmail = (data: VisitorRegistrationData) => {
  if (/^Ensis donation\b/i.test(data.service)) {
    return buildDonationUserEmail(data);
  }
  const dir = assetDir();
  const used = new Map<string, string>();
  const img = (cid: string, file: string, width: number, alt = "", style = "") => {
    used.set(cid, file);
    return `<img src="cid:${cid}" width="${width}" alt="${esc(alt)}" style="display:block;border:0;outline:none;text-decoration:none;width:${width}px;height:auto;${style}">`;
  };

  const isContact = /contact/i.test(data.service);
  const isDonation = /donation/i.test(data.service);
  const isPreBooking = /pre-booking/i.test(data.service);
  const statusLabel = isDonation
    ? "Donation Receipt"
    : isContact
      ? "Enquiry Received"
      : isPreBooking
        ? "Pre-Booking Received"
        : "Registration Received";
  const service = serviceTitle(data.service);
  const emailSubject = isDonation || isContact || isPreBooking
    ? `${statusLabel} – ${data.registrationNumber} – Ensis`
    : `${service} – ${statusLabel} – ${data.registrationNumber} – Ensis`;
  const rows = visitorRows(data).map((r) =>
    r.label === "Visitor Name" || r.label === "Donor Name"
      ? { ...r, label: "Your Name" }
      : r
  );
  const firstName = data.name.trim().split(/\s+/)[0] || data.name;
  const contact = {
    phone: data.contact?.phone ?? process.env.CONTACT_PHONE ?? "+91 9654900525",
    email: data.contact?.email ?? process.env.CONTACT_EMAIL ?? "info@ensis.in",
    website: data.contact?.website ?? process.env.CONTACT_WEBSITE ?? "www.ensis.in",
  };
  const received = formatSubmittedAt(data.submittedAt);

  const text = (size: number, color: string, weight = 400, extra = "") =>
    `font-family:${FONT};font-size:${f(size)}px;font-weight:${weight};color:${color};line-height:1.25;${extra}`;
  const gap = (h: number) => `<tr><td height="${f(h)}" style="height:${f(h)}px;line-height:${f(h)}px;font-size:1px">&nbsp;</td></tr>`;
  const br = `<br class="d-br">`;

  const detailRow = (r: { label: string; value: string; green?: boolean }, i: number) => {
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

  const eyebrow = `<div style="${text(22.9, GREEN, 700, `line-height:${f(28)}px;`)}">${isDonation ? "DONATION RECEIVED" : isContact ? "ENQUIRY RECEIVED" : isPreBooking ? "PRE-BOOKING RECEIVED" : "REGISTRATION RECEIVED"}</div>`;
  // The heading in lines of about 21 letters at most, each kept whole ("Family Assistance &" / "Coordination Service")
  const titleLines: string[] = [];
  for (const word of service.split(/\s+/).filter(Boolean)) {
    const last = titleLines[titleLines.length - 1];
    if (last !== undefined && (last + " " + word).length <= 21) titleLines[titleLines.length - 1] = `${last} ${word}`;
    else titleLines.push(word);
  }
  const titleHtml = titleLines.map((l) => `<span style="white-space:nowrap">${esc(l)}</span>`).join("<br>");
  const title = `<div style="${text(35.4, INK, 700, `line-height:${f(45.5)}px;margin-top:${f(27.5)}px;`)}">${titleHtml}</div>`;
  const dear = (mt: number) => `<div style="${text(28.4, INK, 700, `line-height:${f(37.2)}px;margin-top:${f(mt)}px;`)}">Dear ${esc(firstName)} ji,</div>`;

  const step = (n: string, label: string, last = false) => `
    <tr><td style="padding:0 ${f(18)}px ${last ? 0 : f(5)}px ${f(32)}px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;background:#f8fcfd;border-radius:${f(10)}px"><tr>
        <td width="${f(63)}" height="${f(44)}" align="center" valign="middle" bgcolor="#c4eee2" style="width:${f(63)}px;height:${f(44)}px;background:#c4eee2;border-radius:${f(10)}px;${text(25.3, "#108962", 700, "line-height:1;")}">${n}</td>
        <td valign="middle" style="padding:0 ${f(10)}px 0 ${f(13.6)}px;${text(19.9, "#111111", 400, "line-height:1.2;")}">${label}</td>
      </tr></table>
    </td></tr>`;

  const preheader = esc(
    isDonation
      ? `Donation receipt ${data.registrationNumber}: ${service}. Thank you for your generosity.`
      : `${isContact ? "Enquiry" : isPreBooking ? "Pre-booking" : "Registration"} received ${data.registrationNumber}: ${service}. A Ensis Assistant will contact you.`
  );
  const phoneDigits = contact.phone.replace(/[^\d+]/g, "");

  const rawHtml = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>${esc(statusLabel)} – Ensis</title>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">
  <!--[if mso]><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
  <style>
    body{margin:0;padding:0;width:100% !important;background:#ffffff;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
    table{border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0}
    img{-ms-interpolation-mode:bicubic}
    a{color:inherit}
    @media only screen and (max-width:620px){
      .wrap{width:100% !important;min-width:0 !important}
      br.d-br{display:none !important}
      /*MOBILE_FONTS*/
      .d-only{display:none !important}
      .m-only{display:block !important;max-height:none !important;overflow:visible !important}
      .stack{display:block !important;width:100% !important;box-sizing:border-box}
      .hide-m{display:none !important}
      .side-m{padding-left:14px !important;padding-right:14px !important}
      .lab{padding:10px 14px 0 14px !important;border-bottom:0 !important}
      .val{padding:2px 14px 10px 14px !important}
      .btn-cell a{padding:12px 6px !important;font-size:19px !important}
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

      <!-- Heading and greeting beside one whole family photo; on a phone the photo sits under the heading -->
      <tr><td class="d-only" style="padding:0">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td valign="top" width="${700 - 2 - HERO_W}" style="width:${700 - 2 - HERO_W}px;padding:0 0 0 ${f(37.2)}px">
              <table role="presentation" width="100%" height="${HERO_H + f(10)}" cellpadding="0" cellspacing="0" border="0" style="height:${HERO_H + f(10)}px">
                <tr><td valign="top" style="padding:${f(34)}px 0 0 0">${eyebrow}${title}</td></tr>
                <tr><td valign="bottom" style="padding:0">${dear(10)}</td></tr>
              </table>
            </td>
            <td valign="top" width="${HERO_W}" style="width:${HERO_W}px;padding:${f(10)}px 0 0 0;line-height:0;font-size:0">${img("v-hero-m", "hero-m.jpg", HERO_W, "Our team assisting a family", "width:100%;max-width:" + HERO_W + "px;margin-left:auto;")}</td>
          </tr>
        </table>
      </td></tr>
      <tr><td class="m-only" style="display:none;max-height:0;overflow:hidden;mso-hide:all;padding:0">
        <div class="side-m" style="padding:${f(30)}px ${f(38)}px 0 ${f(37.2)}px">${eyebrow}${title.replace(`margin-top:${f(27.5)}px`, `margin-top:${f(14)}px`)}</div>
        <div style="padding:${f(14)}px 0 0 0;line-height:0;font-size:0">${img("v-hero-m", "hero-m.jpg", f(584), "Our team assisting a family", "width:100%;max-width:" + f(584) + "px;margin-left:auto;")}</div>
        <div class="side-m" style="padding:0 ${f(38)}px 0 ${f(37.2)}px">${dear(0)}</div>
      </td></tr>

      <tr><td class="side-m" style="padding:${f(3.5)}px ${f(38)}px 0 ${f(37.2)}px">
        <div style="${text(19.4, "#000000", 400, `line-height:${f(27)}px;`)}">${
          isDonation
            ? `Thank you for your generous donation towards dignified last-rites support through Ensis. Your payment confirmation details are below.`
            : `Thank you for reaching out to us. Your details have been received, and a Ensis Assistant will ${br}contact you to understand your requirements.`
        }</div>
      </td></tr>
      ${gap(32)}

      <!-- Your Registration Details -->
      <tr><td class="side-m" style="padding:0 ${f(38)}px 0 ${f(37.2)}px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #aab6d2;border-radius:${f(8)}px;border-collapse:separate;background:#edf2fa">
          <tr><td style="padding:${f(8)}px ${f(20)}px ${f(6)}px ${f(18)}px;background:#dee6f3;border-radius:${f(8)}px ${f(8)}px 0 0">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
              <td valign="middle" style="${text(26.8, BLUE, 600, `line-height:${f(34)}px;`)}">${isDonation ? "Your Donation Details" : isContact ? "Your Enquiry Details" : isPreBooking ? "Your Pre-Booking Details" : "Your Registration Details"}</td>
              <td class="hide-m" align="right" valign="middle" style="${text(17.5, "#0a0a14", 400, "white-space:nowrap;")}">${esc(received)}</td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:${f(2)}px 0 ${f(2)}px 0">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows.map(detailRow).join("")}</table>
          </td></tr>
        </table>
      </td></tr>
      ${gap(23)}

      <!-- What happens next? -->
      <tr><td class="side-m" style="padding:0 ${f(27)}px 0 ${f(27)}px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;background:#e1f6f1;border-radius:${f(12)}px">
          <tr>
            <td style="padding:${f(10)}px 0 ${f(10)}px ${f(18)}px">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
                <td width="${f(7)}" valign="top" style="width:${f(7)}px;padding:${f(2)}px 0 0 0;font-size:1px;line-height:1px"><div style="width:${f(7)}px;height:${f(80)}px;background:#04a071;border-radius:${f(4)}px;font-size:1px;line-height:1px">&nbsp;</div></td>
                <td valign="top" style="padding:0">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr><td style="padding:0 0 ${f(11)}px ${f(20)}px;${text(27.9, "#10885f", 600, `line-height:${f(34)}px;`)}">What happens next?</td></tr>
                    ${step("01", isDonation ? "Please keep your Receipt No. for your records" : "We review the scope and service availability")}
                    ${step("02", isDonation ? "For any queries, our team is available on call &amp; WhatsApp" : "You receive a quotation for your approval", true)}
                  </table>
                </td>
              </tr></table>
            </td>
          </tr>
        </table>
      </td></tr>
      ${gap(34)}

      <!-- Button -->
      <tr><td class="side-m" align="center" style="padding:0 ${f(38)}px">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" class="btns"><tr>
          <td class="stack btn-cell" width="${f(449)}" align="center" bgcolor="${GREEN_BTN}" style="width:${f(449)}px;background:${GREEN_BTN};border-radius:${f(8)}px"><a href="tel:${esc(phoneDigits)}" style="display:block;text-align:center;text-decoration:none;${text(24.8, "#ffffff", 600, `line-height:${f(50)}px;`)}">Speak with a Ensis Assistant</a></td>
        </tr></table>
      </td></tr>
      ${gap(18)}

      <tr><td align="center" class="side-m" style="padding:0 ${f(38)}px">
        <div style="${text(16.7, "#5b5b60", 400, `line-height:${f(24.5)}px;font-style:italic;`)}">${
          isDonation
            ? `This email confirms your donation receipt with Ensis (Ayurvedic &amp; Panchkarma Infrastructure).`
            : `This email acknowledges your ${isContact ? "enquiry" : isPreBooking ? "pre-booking" : "registration"}. Service booking is confirmed separately after written ${br}acceptance and applicable payment.`
        }</div>
      </td></tr>
      ${gap(21)}

      <tr><td class="side-m" style="padding:0 ${f(38)}px 0 ${f(37.2)}px">
        <div style="${text(18.6, "#000000", 400, `line-height:${f(24)}px;`)}">With care and respect,</div>
        <div style="${text(20.4, INK, 700, `line-height:${f(28)}px;margin-top:${f(3)}px;`)}">Team Ensis</div>
      </td></tr>
      ${gap(22)}
    </table>
    </td></tr>

    <!-- Footer -->
    <tr><td bgcolor="#012758" align="center" style="background:#012758;padding:${f(14)}px ${f(10)}px ${f(15)}px ${f(10)}px">
      <div style="${text(18.3, "#ffffff", 400, `line-height:${f(28)}px;`)}">
        <a class="foot-i" href="tel:${esc(phoneDigits)}" style="color:#ffffff;text-decoration:none">${esc(contact.phone)}</a>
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
    statusLabel,
    service,
    "",
    `Dear ${firstName} ji,`,
    "Thank you for reaching out to us. Your details have been received, and a Ensis Assistant will contact you to understand your requirements.",
    "",
    isContact ? "YOUR ENQUIRY DETAILS" : isPreBooking ? "YOUR PRE-BOOKING DETAILS" : "YOUR REGISTRATION DETAILS",
    ...rows.map((r) => `${r.label}: ${r.value}`),
    "",
    "WHAT HAPPENS NEXT?",
    "01 We review the scope and service availability",
    "02 You receive a quotation for your approval",
    "",
    `Speak with a Ensis Assistant: ${contact.phone}`,
    "",
    `This email acknowledges your ${isContact ? "enquiry" : isPreBooking ? "pre-booking" : "registration"}. Service booking is confirmed separately after written acceptance and applicable payment.`,
    "",
    "With care and respect,",
    "Team Ensis",
    "",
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
