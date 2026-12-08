import fs from "fs";
import path from "path";
import type { EmailAttachment } from "./candidateApplicationEmail";
import type { VisitorRegistrationData } from "./visitorRegistrationEmail";

export interface RenderedDonationEmail {
  subject: string;
  html: string;
  text: string;
  attachments: EmailAttachment[];
}

const ASSET_ROOTS = [
  path.resolve(process.cwd(), "assets/email"),
  path.resolve(__dirname, "../../../assets/email"),
  path.resolve(__dirname, "../../../../assets/email"),
];
const assetRoot = () => ASSET_ROOTS.find((p) => fs.existsSync(p)) ?? ASSET_ROOTS[0];

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const W = 720;

const C = {
  pageBg: "#f4efe3",
  sheetBg: "#fdf9f0",
  cardBg: "#fffefb",
  border: "#eadfc6",
  borderLight: "#f1e8d4",
  navy: "#17356b",
  navyDeep: "#10264f",
  label: "#2b4579",
  gold: "#cf8a16",
  green: "#0f5a3c",
  greenPillBg: "#dff2dc",
  greenPillText: "#136b35",
  greenBoxBg: "#eaf4e9",
  greenBoxBorder: "#d3e6d0",
  text: "#34445f",
  muted: "#5b6a82",
  blueBg: "#eaf3fc",
  blueBorder: "#cfe2f6",
};

const K = {
  title: "#0b3a2b",
  gold: "#c08f3d",
  label: "#354849",
  value: "#06251c",
  text: "#263a3a",
  sub: "#465564",
  cardBg: "#fffdf8",
  cardBorder: "#efe6d3",
  rowLine: "#f0e9d8",
  boxBg: "#fbf5e8",
  boxBorder: "#f0e5cb",
  noticeBg: "#fdf8ea",
  noticeBorder: "#f1e6c9",
  greenBoxBg: "#eef6ec",
  greenBoxBorder: "#d9e9d4",
  pillBg: "#e0f2dd",
  pillText: "#1d6a3d",
};

const esc = (v: unknown) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const fmtIstDate = (d?: Date) =>
  new Date(d || new Date())
    .toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    })
    .replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase());

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "MV";

const spacer = (h: number) =>
  `<tr><td style="height:${h}px;line-height:${h}px;font-size:0;mso-line-height-rule:exactly;">&nbsp;</td></tr>`;

class DonationImages {
  list: EmailAttachment[] = [];
  private seen = new Set<string>();

  add(relPath: string): string | null {
    const cid = `${relPath.replace(/[^a-z0-9]/gi, "-")}@moksha-voyage`;
    if (this.seen.has(cid)) return cid;
    const full = path.join(assetRoot(), relPath);
    if (!fs.existsSync(full)) return null;
    this.seen.add(cid);
    this.list.push({
      filename: path.basename(relPath),
      path: full,
      cid,
      contentDisposition: "inline",
    });
    return cid;
  }

  tag(relPath: string, width: number, height: number | "auto", alt = "", style = ""): string {
    const cid = this.add(relPath);
    if (!cid) return "";
    const fluid = width > 160;
    const hAttr = height === "auto" ? "" : ` height="${height}"`;
    const hCss = height === "auto" ? "height:auto;" : `height:${height}px;`;
    return `<img src="cid:${cid}" width="${width}"${hAttr} alt="${esc(alt)}" style="display:block;border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic;width:${width}px;${fluid ? "max-width:100%;height:auto;" : `min-width:${width}px;${hCss}`}${style}" />`;
  }
}

const cardTd = (inner: string, width: string, o: { bg?: string; border?: string; pad?: string } = {}) =>
  `<td class="col" width="${width}" valign="top" bgcolor="${o.bg || C.cardBg}" style="width:${width};background-color:${o.bg || C.cardBg};border:1px solid ${o.border || C.border};border-radius:12px;padding:${o.pad || "14px"};">${inner}</td>`;

const cdCard = (inner: string, width: string, pad = "14px") =>
  cardTd(inner, width, { bg: K.cardBg, border: K.cardBorder, pad });

const gapCell = `<td class="hide-sm" width="8" style="width:8px;font-size:0;line-height:0;">&nbsp;</td>`;

const bodyRow = (...cells: string[]) => `
    <tr><td class="pad" style="padding:0 18px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr>${cells.join(gapCell)}</tr></table>
    </td></tr>
    ${spacer(10)}`;

const sectionHead = (
  img: DonationImages,
  iconRel: string,
  title: string,
  titleColor: string,
  subColor: string,
  sub = "",
  size = 16,
  badge = 30
) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td width="${badge}" valign="middle" style="width:${badge}px;">${img.tag(iconRel, badge, badge, "")}</td>
    <td width="10" style="width:10px;font-size:0;">&nbsp;</td>
    <td valign="middle">
      <div style="font-family:${SERIF};font-size:${size}px;line-height:${size + 6}px;font-weight:bold;color:${titleColor};">${esc(title)}</div>
      ${sub ? `<div style="font-family:${SANS};font-size:10.5px;line-height:15px;color:${subColor};">${esc(sub)}</div>` : ""}
    </td>
  </tr></table>`;

const tickList = (img: DonationImages, items: string[], textColor: string, size = 11.5, rowPad = 4) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0">${items
    .map(
      (txt) =>
        `<tr><td width="24" valign="top" style="width:24px;padding:${rowPad}px 0;">${img.tag("hr/icons/circle-check.png", 16, 16, "&#10003;")}</td><td valign="top" style="padding:${rowPad}px 0;font-family:${SANS};font-size:${size}px;line-height:${Math.round(size * 1.45)}px;color:${textColor};">${txt}</td></tr>`
    )
    .join("")}</table>`;

const greenPill = (txt: string, bg: string, fg: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${bg}" style="background-color:${bg};border-radius:6px;padding:4px 10px;font-family:${SANS};font-size:11px;line-height:15px;font-weight:bold;color:${fg};white-space:nowrap;">${esc(txt)}</td></tr></table>`;

type StepItem = { icon: string; title: string; text: string };

const stepCards = (
  items: StepItem[],
  img: DonationImages,
  boxBg: string,
  boxBorder: string,
  titleColor: string,
  textColor: string,
  arrowColor: string
) => {
  const cells = items
    .map((s, i) => {
      const box = `<td class="col" width="23%" valign="top" bgcolor="${boxBg}" style="width:23%;background-color:${boxBg};border:1px solid ${boxBorder};border-radius:10px;padding:11px 10px 12px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td valign="middle" style="padding-right:8px;">${img.tag(`hr/icons/n${i + 1}.png`, 22, 22, String(i + 1))}</td>
          <td valign="middle">${img.tag(s.icon, 24, 24, "")}</td>
        </tr></table>
        <p style="margin:8px 0 0;font-family:${SERIF};font-size:13px;line-height:17px;font-weight:bold;color:${titleColor};">${esc(s.title)}</p>
        <p style="margin:3px 0 0;font-family:${SANS};font-size:10.5px;line-height:15px;color:${textColor};">${esc(s.text)}</p>
      </td>`;
      const arrow =
        i < items.length - 1
          ? `<td class="hide-sm" width="18" align="center" valign="middle" style="width:18px;font-family:${SERIF};font-size:22px;line-height:22px;color:${arrowColor};">&rsaquo;</td>`
          : "";
      return box + arrow;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr>${cells}</tr></table>`;
};

const supportRows = (img: DonationImages, color: string, supportEmail: string, supportPhone: string) => {
  const row = (icon: string, inner: string) =>
    `<tr><td width="22" valign="middle" style="width:22px;padding:3px 0;">${img.tag(icon, 14, 14, "")}</td><td valign="middle" style="padding:3px 0;font-family:${SANS};font-size:11.5px;line-height:16px;color:${color};">${inner}</td></tr>`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;">
    ${row("hr/icons/mail.png", `<a href="mailto:${esc(supportEmail)}" style="color:${color};text-decoration:none;">${esc(supportEmail)}</a>`)}
    ${row("hr/icons/phone.png", `<a href="tel:${esc(supportPhone.replace(/\s+/g, ""))}" style="color:${color};text-decoration:none;">${esc(supportPhone)}&nbsp; (24&times;7 Helpline)</a>`)}
    ${row("hr/icons/pin.png", "Ensis &bull; Namo Gange Trust, Delhi NCR")}
  </table>`;
};

const emailShell = (title: string, body: string) => `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <meta name="format-detection" content="telephone=no,date=no,address=no,email=no" />
  <title>${esc(title)}</title>
  <!--[if mso]>
  <noscript><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
  <style>table,td{border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;}td,div,p,a,span{mso-line-height-rule:exactly;}</style>
  <![endif]-->
  <style>
    body { margin:0; padding:0; background-color:${C.pageBg}; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
    table { border-collapse:collapse; }
    img { border:0; line-height:100%; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; }
    a { color:${C.navy}; }
    @media only screen and (max-width: 660px) {
      .sheet { width:100% !important; border-radius:0 !important; border:none !important; }
      .col { display:block !important; width:100% !important; box-sizing:border-box !important; margin-bottom:10px !important; }
      .hide-sm { display:none !important; }
      .pad { padding-left:12px !important; padding-right:12px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${C.pageBg};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.pageBg}" style="background-color:${C.pageBg};">
  <tr><td align="center" style="padding:20px 8px;">
    <!--[if mso]><table role="presentation" width="${W}" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
    <table role="presentation" class="sheet" width="${W}" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.sheetBg}" style="width:${W}px;max-width:100%;background-color:${C.sheetBg};border:1px solid ${C.border};border-radius:14px;">
      ${body}
    </table>
    <!--[if mso]></td></tr></table><![endif]-->
  </td></tr>
</table>
</body>
</html>`;

const footerBar = (year: number) => `
    <tr><td bgcolor="${C.navyDeep}" style="background-color:${C.navyDeep};padding:14px 20px;border-bottom-left-radius:13px;border-bottom-right-radius:13px;text-align:center;">
      <p style="margin:0;font-family:${SANS};font-size:11px;line-height:16px;font-weight:bold;color:#f3d28f;letter-spacing:0.3px;">Dignity in Every Service &middot; Compassionate Care &middot; Support for Families &middot; Cleaner Ganga</p>
      <p style="margin:4px 0 0;font-family:${SANS};font-size:11px;line-height:16px;color:#dbe4f3;">&copy; ${year} Ensis &bull; Ayurvedic &amp; Panchkarma Infrastructure &bull; <a href="https://www.ensis.in" style="color:#ffffff;text-decoration:none;">www.ensis.in</a></p>
    </td></tr>`;

function extractDonationParts(d: VisitorRegistrationData) {
  const fields = d.fields ?? [];
  const findVal = (re: RegExp) => fields.find((f) => re.test(f.label))?.value || "";
  const sewaTitle =
    findVal(/^sewa offered$/i) ||
    d.service.replace(/^Ensis donation\s*[—–-]\s*/i, "").trim() ||
    "Antim Sanskar Sewa";
  const amount = findVal(/^donation amount$/i) || "Online Donation";
  const frequency = findVal(/^frequency$/i) || "One-Time";
  const paymentMethod = findVal(/^payment method$/i) || "Razorpay";
  const paymentId = findVal(/^payment id$/i) || "-";
  const pinCode = findVal(/^pin code$/i);
  const pan = findVal(/^pan$/i);
  const inMemory = findVal(/^in memory of$/i) || d.details || "";
  const acknowledgement = findVal(/^public acknowledgement$/i) || "Allowed";
  const supportEmail = process.env.CONTACT_EMAIL || process.env.VISITOR_REPLY_TO || "info@ensis.in";
  const supportPhone = "+91 9654900525";
  const submitted = fmtIstDate(d.submittedAt);
  const year = new Date().getFullYear();
  const crmUrl = d.crmUrl || `${(process.env.ADMIN_URL || "https://admin.ensis.in").replace(/\/+$/, "")}/donations`;

  return {
    fields,
    sewaTitle,
    amount,
    frequency,
    paymentMethod,
    paymentId,
    pinCode,
    pan,
    inMemory,
    acknowledgement,
    supportEmail,
    supportPhone,
    submitted,
    year,
    crmUrl,
  };
}

/**
 * Donor Confirmation Email ("Thank You! Your Donation of … Has Been Successfully Received – MV-DN-…")
 * Styled to match the multi-card compassionate receipt format adapted for Ensis / Namo Gange Trust.
 */
export function buildDonationUserEmail(d: VisitorRegistrationData): RenderedDonationEmail {
  const img = new DonationImages();
  const p = extractDonationParts(d);
  const firstName = d.name.trim() || "Donor";

  const detailRow = (icon: string, label: string, val: string, last = false) => {
    const line = last ? "" : `border-bottom:1px solid ${K.rowLine};`;
    return `<tr>
      <td width="28" valign="middle" style="width:28px;padding:9px 0;${line}">${img.tag(icon, 18, 18, "")}</td>
      <td width="118" valign="middle" style="width:118px;padding:9px 4px;font-family:${SANS};font-size:11.5px;line-height:16px;color:${K.label};${line}">${esc(label)}</td>
      <td valign="middle" style="padding:9px 0;font-family:${SANS};font-size:12.5px;line-height:16px;font-weight:bold;color:${K.value};${line}">${val}</td>
    </tr>`;
  };

  const statusPill = greenPill("Payment Successful", K.pillBg, K.pillText);

  const greetingCard = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td class="col" width="70%" valign="top" style="padding-right:14px;">
        <p style="margin:0;font-family:${SERIF};font-size:19px;line-height:25px;color:${K.title};">Dear <b>${esc(firstName)}</b>,</p>
        <p style="margin:2px 0 0;font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:${K.gold};">Namaste!</p>
        <p style="margin:8px 0 0;font-family:${SANS};font-size:12.5px;line-height:18px;color:${K.text};">Thank you for your generous donation of <b>${esc(p.amount)}</b> towards <b>${esc(p.sewaTitle)}</b> at Ensis. Your payment has been verified and recorded with gratitude.</p>
      </td>
      <td class="col" width="30%" valign="top">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr>
          <td bgcolor="${K.boxBg}" style="background-color:${K.boxBg};border:1px solid ${K.boxBorder};border-radius:10px;padding:10px 12px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td valign="top" style="padding-right:8px;font-family:${SERIF};font-size:34px;line-height:30px;color:${K.gold};">&ldquo;</td>
              <td valign="top" style="font-family:${SERIF};font-size:12.5px;line-height:18px;color:${K.title};">A Compassionate Support For Life&rsquo;s Final Journey</td>
            </tr></table>
            <div style="margin-top:8px;height:2px;background-color:${K.gold};width:48px;"></div>
          </td>
        </tr></table>
      </td>
    </tr></table>`;

  const detailsCard = `
    ${sectionHead(img, "hr/icons/doc.png", "Your Donation Details", K.title, K.sub, "", 17, 30)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;"><tr>
      <td class="col" width="50%" valign="top" style="padding-right:10px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          ${detailRow("hr/icons/doc.png", "Receipt No.", esc(d.registrationNumber))}
          ${detailRow("hr/icons/chart.png", "Amount", esc(p.amount))}
          ${detailRow("hr/icons/cal.png", "Frequency", esc(p.frequency), true)}
        </table>
      </td>
      <td class="col" width="50%" valign="top" style="padding-left:10px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          ${detailRow("hr/icons/target.png", "Sewa / Cause", esc(p.sewaTitle))}
          ${detailRow("hr/icons/cal.png", "Payment Date", esc(p.submitted))}
          ${detailRow("hr/icons/clock.png", "Donation Status", statusPill, true)}
        </table>
      </td>
    </tr></table>`;

  const statusCard = `
    ${sectionHead(img, "hr/icons/circle-check.png", "Submission Status", K.title, K.sub, "Here is the current status of your donation.", 16, 28)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:10px;border-collapse:separate;"><tr><td bgcolor="${K.greenBoxBg}" style="background-color:${K.greenBoxBg};border:1px solid ${K.greenBoxBorder};border-radius:8px;padding:12px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle" style="padding-right:8px;">${img.tag("hr/icons/circle-check.png", 22, 22, "&#10003;")}</td>
        <td valign="middle" style="font-family:${SERIF};font-size:15.5px;line-height:20px;font-weight:bold;color:${K.title};">Donation Verified &amp; Recorded</td>
      </tr></table>
      <div style="font-family:${SANS};font-size:11.5px;line-height:17px;color:${K.text};padding-top:6px;">Your contribution of ${esc(p.amount)} (${esc(p.paymentMethod)}) has been received by Namo Gange Trust / Ensis.</div>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:9px;"><tr>
        <td style="font-family:${SANS};font-size:11px;line-height:15px;color:${K.label};padding-right:6px;">Receipt No.</td>
        <td bgcolor="#ffffff" style="background-color:#ffffff;border:1px solid ${K.greenBoxBorder};border-radius:6px;padding:4px 9px;font-family:${SANS};font-size:12px;line-height:15px;font-weight:bold;color:${K.value};">${esc(d.registrationNumber)}</td>
      </tr></table>
    </td></tr></table>`;

  const sharedItems = [
    `<b>Donor Name:</b> ${esc(firstName)}`,
    `<b>Contribution:</b> ${esc(p.amount)} (${esc(p.frequency)})`,
    `<b>Sewa / Cause:</b> ${esc(p.sewaTitle)}`,
    `<b>Payment Mode:</b> ${esc(p.paymentMethod)}`,
    ...(p.pinCode ? [`<b>PIN Code:</b> ${esc(p.pinCode)}`] : []),
    ...(p.pan ? [`<b>PAN (80G):</b> ${esc(p.pan)}`] : []),
    ...(p.inMemory ? [`<b>In Memory Of:</b> ${esc(p.inMemory)}`] : []),
  ];

  const sharedCard = `
    ${sectionHead(img, "hr/icons/note-check.png", "What You Shared", K.title, K.sub, "A quick summary of the details you submitted:", 16, 28)}
    <div style="padding-top:6px;">${tickList(img, sharedItems, K.text, 11, 4)}</div>`;

  const noticeBox = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td width="34" valign="middle" style="width:34px;">${img.tag("hr/icons/info.png", 26, 26, "Info")}</td>
      <td valign="middle" style="font-family:${SANS};font-size:11.5px;line-height:16px;color:${K.text};">Your kindness directly supports dignified Antim Sanskar and cremation assistance for families in need via Ensis (Ayurvedic &amp; Panchkarma Infrastructure). Please save Receipt No. <b>${esc(d.registrationNumber)}</b> for tax or reference queries.</td>
    </tr></table>`;

  const userSteps: StepItem[] = [
    { icon: "hr/icons/doc.png", title: "Payment Verified", text: "Razorpay confirmed settlement and logged your payment." },
    { icon: "hr/icons/note-check.png", title: "Receipt Logged", text: `Receipt ${d.registrationNumber} is recorded with Namo Gange Trust.` },
    { icon: "hr/icons/users.png", title: "Sewa Allocated", text: `Directed towards ${p.sewaTitle} operations on the ground.` },
    { icon: "hr/icons/mail.png", title: "80G & Follow-Up", text: "Our donor desk provides updates and any requested tax certificates." },
  ];

  const importantItems = [
    `Amount paid: <b>${esc(p.amount)}</b> (${esc(p.frequency)}) via ${esc(p.paymentMethod)}.`,
    `Quote receipt number <b>${esc(d.registrationNumber)}</b> in any email or helpline query.`,
    "Contributions support Ensis (Namo Gange Trust); 80G tax requests are handled by our accounts desk.",
    "No further action is required from your side right now.",
  ];

  const body = `
    <tr><td style="padding:0;font-size:0;line-height:0;">${img.tag("visitor/header.jpg", W - 2, "auto", "Ensis — Donation Receipt", "border-top-left-radius:13px;border-top-right-radius:13px;")}</td></tr>
    <tr><td bgcolor="${K.title}" style="background-color:${K.title};padding:10px 20px;text-align:center;">
      <span style="font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:#ffffff;letter-spacing:0.6px;">DONATION RECEIPT &bull; PAYMENT CONFIRMED</span>
    </td></tr>
    ${spacer(10)}
    ${bodyRow(cdCard(greetingCard, "100%", "16px 18px"))}
    ${bodyRow(cdCard(detailsCard, "100%", "14px 18px 8px"))}
    ${bodyRow(cdCard(statusCard, "49%"), cdCard(sharedCard, "49%"))}
    ${bodyRow(cardTd(noticeBox, "100%", { bg: K.noticeBg, border: K.noticeBorder, pad: "10px 14px" }))}
    ${bodyRow(
      cdCard(
        `${sectionHead(img, "hr/icons/cal.png", "What Happens Next?", K.title, K.sub, "", 16, 28)}<div style="padding-top:10px;">${stepCards(userSteps, img, K.boxBg, K.boxBorder, K.title, K.sub, K.gold)}</div>`,
        "100%"
      )
    )}
    ${bodyRow(
      cdCard(
        `${sectionHead(img, "hr/icons/info.png", "Important Information", K.title, K.sub, "", 16, 28)}<div style="padding-top:6px;">${tickList(img, importantItems, K.text, 11, 3)}</div>`,
        "54%"
      ),
      cdCard(
        `${sectionHead(img, "hr/icons/headset.png", "Need Any Assistance?", K.title, K.sub, "", 16, 28)}
        <p style="margin:6px 0 0;font-family:${SANS};font-size:11px;line-height:16px;color:${K.sub};">If you have any questions, please contact our Donor Care Desk and mention receipt ${esc(d.registrationNumber)}.</p>
        ${supportRows(img, K.text, p.supportEmail, p.supportPhone)}`,
        "44%"
      )
    )}
    <tr><td class="pad" style="padding:8px 18px 12px;font-family:${SANS};color:${K.text};font-size:12.5px;line-height:19px;">
      <p style="margin:0;">Thank you for standing with dignity and compassion.</p>
      <p style="margin:6px 0 0;">Warm regards,</p>
      <p style="margin:2px 0 0;font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:${K.title};">Donor Care Team</p>
      <p style="margin:0;font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:${K.title};">Ensis &nbsp;<span style="color:${K.gold};font-weight:normal;">&mdash;&mdash;&mdash;</span></p>
    </td></tr>
    ${footerBar(p.year)}`;

  const subject = `Thank You! Your Donation of ${p.amount} Has Been Successfully Received – ${d.registrationNumber} – Ensis`;
  const text = [
    `Dear ${firstName},`,
    "",
    "Namaste!",
    `Thank you for your generous donation of ${p.amount} towards ${p.sewaTitle} at Ensis. Your payment has been verified and recorded.`,
    "",
    `Receipt No.: ${d.registrationNumber}`,
    `Amount: ${p.amount} (${p.frequency})`,
    `Sewa / Cause: ${p.sewaTitle}`,
    `Payment Method: ${p.paymentMethod}`,
    `Payment Date: ${p.submitted}`,
    "Donation Status: Payment Successful",
    "",
    "What Happens Next:",
    ...userSteps.map((st, i) => `${i + 1}. ${st.title} – ${st.text}`),
    "",
    `Need Any Assistance? ${p.supportEmail} | ${p.supportPhone} (24x7 Helpline) | Ensis, Delhi NCR`,
    "",
    "Warm regards,",
    "Donor Care Team",
    "Ensis (Ayurvedic &amp; Panchkarma Infrastructure)",
  ].join("\n");

  return { subject, html: emailShell(subject, body), text, attachments: img.list };
}

/**
 * Admin Notification Email ("New Donation Received: ₹… from … (MV-DN-…)")
 * Matches the structured Ensis Admin dashboard-card notification format for Ensis.
 */
export function buildDonationAdminEmail(d: VisitorRegistrationData): RenderedDonationEmail {
  const img = new DonationImages();
  const p = extractDonationParts(d);
  const firstWord = d.name.trim().split(/\s+/)[0] || "the donor";

  const profileRow = (icon: string, value: string, bold = false) =>
    value
      ? `<tr>
        <td width="24" valign="middle" style="width:24px;min-width:24px;padding:4px 9px 4px 0;">${img.tag(icon, 15, 15, "")}</td>
        <td valign="middle" style="padding:4px 0;word-break:break-word;font-family:${bold ? SERIF : SANS};font-size:${bold ? 15 : 11.5}px;line-height:${bold ? 19 : 16}px;${bold ? "font-weight:bold;" : ""}color:${C.navy};">${value}</td>
      </tr>`
      : "";

  const appRow = (icon: string, label: string, value: string, last = false) => {
    const line = last ? "" : `border-bottom:1px solid ${C.borderLight};`;
    return `<tr>
      <td width="26" valign="middle" style="width:26px;padding:7px 0;${line}">${img.tag(icon, 15, 15, "")}</td>
      <td width="112" valign="middle" style="width:112px;padding:7px 4px;font-family:${SANS};font-size:11.5px;line-height:15px;color:${C.label};${line}">${esc(label)}</td>
      <td valign="middle" style="padding:7px 0;font-family:${SANS};font-size:12px;line-height:16px;font-weight:bold;color:${C.navy};${line}">${value}</td>
    </tr>`;
  };

  const headerText = `
    <p style="margin:0;font-family:${SANS};font-size:11px;line-height:15px;font-weight:bold;letter-spacing:1.2px;color:${C.gold};text-transform:uppercase;">Ensis &bull; Namo Gange Trust</p>
    <p style="margin:6px 0 0;font-family:${SERIF};font-size:25px;line-height:31px;font-weight:bold;color:${C.navyDeep};">New Donation <span style="color:${C.gold};">Received</span></p>
    <p style="margin:2px 0 0;font-family:${SANS};font-size:13px;line-height:19px;color:${C.navy};">Donor Profile, Payment Summary &amp; Recommended Action</p>
    <p style="margin:14px 0 0;font-family:${SERIF};font-size:16px;line-height:21px;font-weight:bold;color:${C.navy};">Dear Admin Team,</p>
    <p style="margin:3px 0 0;font-family:${SANS};font-size:12px;line-height:18px;color:${C.text};"><b>${esc(d.name)}</b> has completed an online donation of <b>${esc(p.amount)}</b> towards <b>${esc(p.sewaTitle)}</b>. Razorpay verification succeeded; review the record in CRM.</p>`;

  const monogram = `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" valign="middle" width="96" height="106" bgcolor="#eef4ee" style="width:96px;height:106px;background-color:#eef4ee;border:1px solid ${C.greenBoxBorder};border-radius:8px;font-family:${SANS};font-size:28px;font-weight:bold;color:${C.green};">${esc(initialsOf(d.name))}</td></tr></table>`;

  const profileCard = `
    ${sectionHead(img, "hr/icons/users.png", "Donor Profile", C.navy, C.muted)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:10px;"><tr>
      <td width="106" valign="top" style="width:106px;padding-right:10px;">${monogram}</td>
      <td valign="top">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
          ${profileRow("hr/icons/user.png", esc(d.name), true)}
          ${profileRow("hr/icons/mail.png", d.email ? `<a href="mailto:${esc(d.email)}" style="color:${C.navy};text-decoration:none;">${esc(d.email)}</a>` : "")}
          ${profileRow("hr/icons/phone.png", d.phone ? `<a href="tel:${esc(d.phone.replace(/\s+/g, ""))}" style="color:${C.navy};text-decoration:none;">${esc(d.phone)}</a>` : "")}
          ${profileRow("hr/icons/pin.png", esc(p.pinCode ? `PIN ${p.pinCode}` : "Website Donor"))}
          ${profileRow("hr/icons/info.png", esc(`Public Ack: ${p.acknowledgement}`))}
        </table>
      </td>
    </tr></table>`;

  const openBtn = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:10px;"><tr><td bgcolor="#0f4f36" style="background-color:#0f4f36;border-radius:7px;padding:8px 14px;"><a href="${esc(p.crmUrl)}" style="color:#ffffff;font-family:${SANS};font-size:11.5px;line-height:14px;font-weight:bold;text-decoration:none;white-space:nowrap;">Open in Admin Panel &rarr;</a></td></tr></table>`;

  const detailsCard = `
    ${sectionHead(img, "hr/icons/doc.png", "Donation Details", C.navy, C.muted)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;">
      ${appRow("hr/icons/doc.png", "Reference ID", esc(d.registrationNumber))}
      ${appRow("hr/icons/target.png", "Form Type", "Online Donation")}
      ${appRow("hr/icons/cal.png", "Submitted On", esc(p.submitted))}
      ${appRow("hr/icons/globe.png", "Source", "Ensis Website")}
      ${appRow("hr/icons/clock.png", "Status", greenPill("Payment Successful", C.greenPillBg, C.greenPillText), true)}
    </table>
    ${openBtn}`;

  const infoCell = (f: { label: string; value: string } | undefined, side: "l" | "r") =>
    f
      ? `<td class="col" width="50%" valign="top" style="width:50%;padding:7px ${side === "l" ? "10px" : "0"} 7px ${side === "r" ? "10px" : "0"};border-bottom:1px solid ${C.borderLight};">
          <div style="font-family:${SANS};font-size:10.5px;line-height:14px;color:${C.label};">${esc(f.label)}</div>
          <div style="font-family:${SANS};font-size:12px;line-height:17px;font-weight:bold;color:${C.navy};padding-top:2px;">${esc(f.value)}</div>
        </td>`
      : `<td class="col hide-sm" width="50%" style="width:50%;border-bottom:1px solid ${C.borderLight};">&nbsp;</td>`;

  const pairs: string[] = [];
  for (let i = 0; i < p.fields.length; i += 2) {
    pairs.push(`<tr>${infoCell(p.fields[i], "l")}${infoCell(p.fields[i + 1], "r")}</tr>`);
  }

  const infoCard = `
    ${sectionHead(img, "hr/icons/chart.png", "Submitted Information", C.navy, C.muted, "Everything shared during donation checkout:")}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;">${pairs.join("")}</table>`;

  const highlights = [
    `<b>Amount:</b> ${esc(p.amount)} (${esc(p.frequency)})`,
    `<b>Sewa / Cause:</b> ${esc(p.sewaTitle)}`,
    `<b>Payment Mode:</b> ${esc(p.paymentMethod)}`,
    `<b>Public Acknowledgement:</b> ${esc(p.acknowledgement)}`,
  ];

  const leftCard = p.inMemory
    ? `${sectionHead(img, "hr/icons/note-check.png", `In Memory / Dedication (from ${firstWord})`, C.navy, C.muted)}
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;border-collapse:separate;"><tr><td bgcolor="#fffaf0" style="background-color:#fffaf0;border:1px solid ${C.borderLight};border-left:3px solid ${C.gold};border-radius:8px;padding:10px 12px;font-family:${SANS};font-size:12px;line-height:18px;color:${C.text};">${esc(p.inMemory)}</td></tr></table>
       <div style="padding-top:8px;">${tickList(img, highlights, C.text, 11.5, 4)}</div>`
    : `${sectionHead(img, "hr/icons/note-check.png", "Key Highlights", C.navy, C.muted, "Quick overview from the donation:")}
       <div style="padding-top:8px;">${tickList(img, highlights, C.text, 11.5, 5)}</div>`;

  const actionCard = `
    ${sectionHead(img, "hr/icons/bulb.png", "Recommended Action", C.navy, C.muted, "", 15)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;border-collapse:separate;"><tr>
      <td width="42" valign="top" bgcolor="${C.greenBoxBg}" style="width:42px;background-color:${C.greenBoxBg};border:1px solid ${C.greenBoxBorder};border-right:0;border-radius:8px 0 0 8px;padding:10px 0 10px 10px;">${img.tag("hr/icons/circle-check.png", 26, 26, "")}</td>
      <td valign="top" bgcolor="${C.greenBoxBg}" style="background-color:${C.greenBoxBg};border:1px solid ${C.greenBoxBorder};border-left:0;border-radius:0 8px 8px 0;padding:10px 10px 10px 6px;">
        <div style="font-family:${SERIF};font-size:14.5px;line-height:19px;font-weight:bold;color:${C.navy};">Verify Settlement &amp; Acknowledge Donor</div>
        <div style="font-family:${SANS};font-size:11px;line-height:16px;color:${C.text};padding-top:3px;">Confirm payment <b>${esc(p.paymentId)}</b> (${esc(p.amount)}) in Razorpay settlements, issue an 80G tax receipt if PAN is present, and log thank-you outreach in CRM.</div>
      </td>
    </tr></table>`;

  const adminSteps: StepItem[] = [
    { icon: "hr/icons/chart.png", title: "Verify Settlement", text: "Match payment ID and amount in Razorpay settlements." },
    { icon: "hr/icons/doc.png", title: "Confirm in CRM", text: `Verify receipt ${d.registrationNumber} status under Donations.` },
    { icon: "hr/icons/note-check.png", title: "Issue 80G Receipt", text: p.pan ? `Prepare 80G tax receipt for PAN ${p.pan}.` : "Send 80G certificate if donor shares PAN details." },
    { icon: "hr/icons/users.png", title: "Donor Outreach", text: "Send personal thank-you note and impact updates." },
  ];

  const adminImportant = [
    "Payment was verified via Razorpay signature / webhook prior to this alert.",
    `Donation receipt ${d.registrationNumber} belongs to Namo Gange Trust / Ensis.`,
    "Keep PAN, phone and address confidential for internal finance use only.",
  ];

  const body = `
    <tr>
      <td bgcolor="${C.sheetBg}" style="background-color:${C.sheetBg};border-top-left-radius:14px;border-top-right-radius:14px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td class="col pad" width="58%" valign="top" style="width:58%;padding:18px 8px 14px 24px;">${headerText}</td>
          <td class="col hide-sm" width="42%" valign="top" align="right" style="width:42%;padding:0;font-size:0;line-height:0;">${img.tag("hr/header-r.jpg", 290, "auto", "Ensis")}</td>
        </tr></table>
      </td>
    </tr>
    ${spacer(8)}
    ${bodyRow(cardTd(profileCard, "49%"), cardTd(detailsCard, "49%"))}
    ${bodyRow(cardTd(infoCard, "100%"))}
    ${bodyRow(cardTd(leftCard, "49%"), cardTd(actionCard, "49%"))}
    ${bodyRow(
      cardTd(
        `${sectionHead(img, "hr/icons/cal.png", "Suggested Next Steps for the Team", C.navy, C.muted)}<div style="padding-top:10px;">${stepCards(adminSteps, img, C.cardBg, C.border, C.navy, C.muted, C.gold)}</div>`,
        "100%"
      )
    )}
    ${bodyRow(
      cardTd(
        `${sectionHead(img, "hr/icons/info.png", "Important Note", C.navy, C.muted, "", 15)}<div style="padding-top:6px;">${tickList(img, adminImportant.map(esc), C.text, 11, 3)}</div>`,
        "55%",
        { bg: C.blueBg, border: C.blueBorder }
      ),
      cardTd(
        `${sectionHead(img, "hr/icons/headset.png", "Need Any Assistance?", C.navy, C.muted, "", 15)}
        <p style="margin:6px 0 0;font-family:${SANS};font-size:11px;line-height:16px;color:${C.muted};">${d.email ? "Reply directly to this email to write to the donor, or contact the trust desk below." : "For any assistance with this donation record, contact the desk below."}</p>
        ${supportRows(img, C.navy, p.supportEmail, p.supportPhone)}`,
        "43%"
      )
    )}
    <tr><td class="pad" style="padding:6px 24px 12px;font-family:${SANS};color:${C.text};font-size:12.5px;line-height:19px;">
      <p style="margin:0;">Warm regards,</p>
      <p style="margin:2px 0 0;font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:${C.navy};">Website Operations Team</p>
      <p style="margin:0;font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:${C.navy};">Ensis &nbsp;<span style="color:${C.gold};font-weight:normal;">&mdash;&mdash;&mdash;</span></p>
    </td></tr>
    ${footerBar(p.year)}`;

  const subject = `New Donation Received: ${p.amount} from ${d.name} (${d.registrationNumber})`;
  const text = [
    "Dear Admin Team,",
    "",
    `${d.name} has completed an online donation of ${p.amount} towards ${p.sewaTitle}.`,
    "",
    `Reference ID: ${d.registrationNumber}`,
    "Form Type: Online Donation",
    `Submitted On: ${p.submitted}`,
    "Source: Ensis Website",
    "Status: Payment Successful",
    "",
    `Donor: ${d.name}`,
    d.email ? `Email: ${d.email}` : "",
    d.phone ? `Phone: ${d.phone}` : "",
    ...p.fields.map((f) => `${f.label}: ${f.value}`),
    "",
    `Recommended Action: Verify settlement for ${p.paymentId} (${p.amount}) and acknowledge donor.`,
    `Open in Admin Panel: ${p.crmUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html: emailShell(subject, body), text, attachments: img.list };
}
