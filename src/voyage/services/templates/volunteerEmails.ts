import fs from "fs";
import path from "path";
import type { EmailAttachment } from "./candidateApplicationEmail";
import type { IVolunteerApplication } from "../../models/volunteerApplication.model";

export interface RenderedVolunteerEmail {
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

const fmtIstDate = (d?: Date | string) =>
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

const fmtDob = (d?: Date | string) => {
  if (!d) return "";
  const parsed = new Date(d);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "MV";

const spacer = (h: number) =>
  `<tr><td style="height:${h}px;line-height:${h}px;font-size:0;mso-line-height-rule:exactly;">&nbsp;</td></tr>`;

class EmailImages {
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
  img: EmailImages,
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

const tickList = (img: EmailImages, items: string[], textColor: string, size = 11.5, rowPad = 4) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0">${items
    .map(
      (txt) =>
        `<tr><td width="24" valign="top" style="width:24px;padding:${rowPad}px 0;">${img.tag("hr/icons/circle-check.png", 16, 16, "&#10003;")}</td><td valign="top" style="padding:${rowPad}px 0;font-family:${SANS};font-size:${size}px;line-height:${Math.round(size * 1.45)}px;color:${textColor};">${txt}</td></tr>`
    )
    .join("")}</table>`;

const statusPillHtml = (txt: string, bg: string, fg: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${bg}" style="background-color:${bg};border-radius:6px;padding:4px 10px;font-family:${SANS};font-size:11px;line-height:15px;font-weight:bold;color:${fg};white-space:nowrap;">${esc(txt)}</td></tr></table>`;

type StepItem = { icon: string; title: string; text: string };

const stepCards = (
  items: StepItem[],
  img: EmailImages,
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

const supportRows = (img: EmailImages, color: string, supportEmail: string, supportPhone: string) => {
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

const maskIdNumber = (val?: string) => {
  const s = (val || "").trim();
  if (!s) return "";
  return s.length <= 4 ? s : `${"*".repeat(Math.max(4, s.length - 4))}${s.slice(-4)}`;
};

const yesNo = (v?: boolean) => (v === true ? "Yes" : v === false ? "No" : "");

export const publicAssetUrl = (stored?: string) => {
  const val = (stored || "").trim();
  if (!val) return "";
  if (/^https?:\/\//i.test(val)) return val;
  const base = (process.env.API_PUBLIC_URL || process.env.PUBLIC_API_URL || "").replace(/\/api\/?$/i, "").replace(/\/+$/, "");
  return base ? `${base}${val.startsWith("/") ? "" : "/"}${val}` : val;
};

function availabilitySummary(v: IVolunteerApplication): string {
  const parts = [
    v.availabilityDays?.length ? v.availabilityDays.join(", ") : "",
    v.preferredTimes?.length ? v.preferredTimes.join(", ") : "",
  ].filter(Boolean);
  return parts.join(" • ") || v.schedulePreference || "To be confirmed";
}

/**
 * Volunteer Confirmation Email ("Your Volunteer Registration Has Been Successfully Submitted – MV-...")
 */
export function buildVolunteerUserEmail(v: IVolunteerApplication): RenderedVolunteerEmail {
  const img = new EmailImages();
  const firstName = v.name.trim() || "Volunteer";
  const supportEmail = process.env.CONTACT_EMAIL || process.env.VISITOR_REPLY_TO || "info@ensis.in";
  const supportPhone = "+91 9654900525";
  const submitted = fmtIstDate(v.createdAt);
  const year = new Date().getFullYear();
  const location = [v.city, v.state].filter(Boolean).join(", ");
  const availability = availabilitySummary(v);

  const detailRow = (icon: string, label: string, val: string, last = false) => {
    const line = last ? "" : `border-bottom:1px solid ${K.rowLine};`;
    return `<tr>
      <td width="28" valign="middle" style="width:28px;padding:9px 0;${line}">${img.tag(icon, 18, 18, "")}</td>
      <td width="118" valign="middle" style="width:118px;padding:9px 4px;font-family:${SANS};font-size:11.5px;line-height:16px;color:${K.label};${line}">${esc(label)}</td>
      <td valign="middle" style="padding:9px 0;font-family:${SANS};font-size:12.5px;line-height:16px;font-weight:bold;color:${K.value};${line}">${val}</td>
    </tr>`;
  };

  const statusPill = statusPillHtml("Received – Awaiting Verification", K.pillBg, K.pillText);

  const greetingCard = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td class="col" width="70%" valign="top" style="padding-right:14px;">
        <p style="margin:0;font-family:${SERIF};font-size:19px;line-height:25px;color:${K.title};">Dear <b>${esc(firstName)}</b>,</p>
        <p style="margin:2px 0 0;font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:${K.gold};">Namaste!</p>
        <p style="margin:8px 0 0;font-family:${SANS};font-size:12.5px;line-height:18px;color:${K.text};">Thank you for registering as a volunteer with <b>Ensis</b>. Your application has been received. Your willingness to offer time and compassion to families in their most difficult moments means a great deal to us.</p>
      </td>
      <td class="col" width="30%" valign="top">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr>
          <td bgcolor="${K.boxBg}" style="background-color:${K.boxBg};border:1px solid ${K.boxBorder};border-radius:10px;padding:10px 12px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td valign="top" style="padding-right:8px;font-family:${SERIF};font-size:34px;line-height:30px;color:${K.gold};">&ldquo;</td>
              <td valign="top" style="font-family:${SERIF};font-size:12.5px;line-height:18px;color:${K.title};">Compassionate Service in Life&rsquo;s Final Journey</td>
            </tr></table>
            <div style="margin-top:8px;height:2px;background-color:${K.gold};width:48px;"></div>
          </td>
        </tr></table>
      </td>
    </tr></table>`;

  const detailsCard = `
    ${sectionHead(img, "hr/icons/doc.png", "Your Registration Details", K.title, K.sub, "", 17, 30)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;"><tr>
      <td class="col" width="50%" valign="top" style="padding-right:10px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          ${detailRow("hr/icons/doc.png", "Volunteer ID", esc(v.code))}
          ${detailRow("hr/icons/pin.png", "City / State", esc(location || v.city))}
          ${detailRow("hr/icons/target.png", "Preferred Role", esc(v.preferredRole || "Any Sewa Role"), true)}
        </table>
      </td>
      <td class="col" width="50%" valign="top" style="padding-left:10px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          ${detailRow("hr/icons/cal.png", "Registered On", esc(submitted))}
          ${detailRow("hr/icons/users.png", "Availability", esc(availability))}
          ${detailRow("hr/icons/clock.png", "Profile Status", statusPill, true)}
        </table>
      </td>
    </tr></table>`;

  const statusCard = `
    ${sectionHead(img, "hr/icons/circle-check.png", "Application Status", K.title, K.sub, "Here is the current status of your volunteer profile.", 16, 28)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:10px;border-collapse:separate;"><tr><td bgcolor="${K.greenBoxBg}" style="background-color:${K.greenBoxBg};border:1px solid ${K.greenBoxBorder};border-radius:8px;padding:12px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle" style="padding-right:8px;">${img.tag("hr/icons/circle-check.png", 22, 22, "&#10003;")}</td>
        <td valign="middle" style="font-family:${SERIF};font-size:15.5px;line-height:20px;font-weight:bold;color:${K.title};">Registration Received</td>
      </tr></table>
      <div style="font-family:${SANS};font-size:11.5px;line-height:17px;color:${K.text};padding-top:6px;">Your volunteer profile has been created and is now awaiting verification by our volunteer coordination team.</div>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:9px;"><tr>
        <td style="font-family:${SANS};font-size:11px;line-height:15px;color:${K.label};padding-right:6px;">Volunteer ID</td>
        <td bgcolor="#ffffff" style="background-color:#ffffff;border:1px solid ${K.greenBoxBorder};border-radius:6px;padding:4px 9px;font-family:${SANS};font-size:12px;line-height:15px;font-weight:bold;color:${K.value};">${esc(v.code)}</td>
      </tr></table>
    </td></tr></table>`;

  const sharedItems = [
    `<b>Name:</b> ${esc(v.name)}`,
    `<b>Mobile / Email:</b> ${esc(v.phone)} &bull; ${esc(v.email)}`,
    ...(v.preferredRole ? [`<b>Preferred Role:</b> ${esc(v.preferredRole)}`] : []),
    ...(v.skills?.length ? [`<b>Skills:</b> ${esc(v.skills.join(", "))}`] : []),
    ...(v.volunteerAreas?.length ? [`<b>Sewa Areas:</b> ${esc(v.volunteerAreas.join(", "))}`] : []),
    ...(v.idProofType ? [`<b>ID Proof:</b> ${esc(v.idProofType)}${v.idProofNumber ? ` (${esc(maskIdNumber(v.idProofNumber))})` : ""}`] : []),
  ];

  const sharedCard = `
    ${sectionHead(img, "hr/icons/note-check.png", "What You Shared", K.title, K.sub, "A quick summary of the details you submitted:", 16, 28)}
    <div style="padding-top:6px;">${tickList(img, sharedItems, K.text, 11, 4)}</div>`;

  const noticeBox = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td width="34" valign="middle" style="width:34px;">${img.tag("hr/icons/info.png", 26, 26, "Info")}</td>
      <td valign="middle" style="font-family:${SANS};font-size:11.5px;line-height:16px;color:${K.text};">Your profile will be activated after our team verifies your details and ID proof. You will be informed by email as soon as your profile is approved.</td>
    </tr></table>`;

  const userSteps: StepItem[] = [
    { icon: "hr/icons/doc.png", title: "Profile Verification", text: "Our team will verify your details and the ID proof you submitted." },
    { icon: "hr/icons/users.png", title: "Coordinator Call", text: "A coordinator will call you to understand your interests and availability." },
    { icon: "hr/icons/cal.png", title: "Orientation", text: "You will be briefed on our sewa process, conduct and safety guidelines." },
    { icon: "hr/icons/mail.png", title: "Sewa Opportunities", text: "Once approved, you will be informed of sewa opportunities near you." },
  ];

  const importantItems = [
    `Your Volunteer ID (<b>${esc(v.code)}</b>) is your reference for all future correspondence.`,
    "Assignments are made based on your availability, skills and location.",
    "Please keep your registered phone number reachable for coordination calls.",
    "Your personal details and ID proof remain confidential with our team.",
  ];

  const body = `
    <tr><td style="padding:0;font-size:0;line-height:0;">${img.tag("visitor/header.jpg", W - 2, "auto", "Ensis — Volunteer Registration", "border-top-left-radius:13px;border-top-right-radius:13px;")}</td></tr>
    <tr><td bgcolor="${K.title}" style="background-color:${K.title};padding:10px 20px;text-align:center;">
      <span style="font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:#ffffff;letter-spacing:0.6px;">VOLUNTEER REGISTRATION &bull; RECEIVED</span>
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
        <p style="margin:6px 0 0;font-family:${SANS};font-size:11px;line-height:16px;color:${K.sub};">If you have any questions, please contact our Volunteer Relations Team and mention ID ${esc(v.code)}.</p>
        ${supportRows(img, K.text, supportEmail, supportPhone)}`,
        "44%"
      )
    )}
    <tr><td class="pad" style="padding:8px 18px 12px;font-family:${SANS};color:${K.text};font-size:12.5px;line-height:19px;">
      <p style="margin:0;">We look forward to serving families together with you.</p>
      <p style="margin:6px 0 0;">Warm regards,</p>
      <p style="margin:2px 0 0;font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:${K.title};">Volunteer Relations Team</p>
      <p style="margin:0;font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:${K.title};">Ensis &nbsp;<span style="color:${K.gold};font-weight:normal;">&mdash;&mdash;&mdash;</span></p>
    </td></tr>
    ${footerBar(year)}`;

  const subject = `Your Volunteer Registration Has Been Successfully Submitted – ${v.code} – Ensis`;
  const text = [
    `Dear ${firstName},`,
    "",
    "Namaste!",
    "Thank you for registering as a volunteer with Ensis. Your application has been received.",
    "",
    `Volunteer ID: ${v.code}`,
    `City / State: ${location || v.city}`,
    `Preferred Role: ${v.preferredRole || "Any Sewa Role"}`,
    `Availability: ${availability}`,
    `Registered On: ${submitted}`,
    "Status: Received – Awaiting Verification",
    "",
    "What Happens Next:",
    ...userSteps.map((st, i) => `${i + 1}. ${st.title} – ${st.text}`),
    "",
    `Need Any Assistance? ${supportEmail} | ${supportPhone} (24x7 Helpline) | Ensis`,
  ].join("\n");

  return { subject, html: emailShell(subject, body), text, attachments: img.list };
}

/**
 * Admin Notification Email ("New Volunteer Registration Received: Name – City (MV-...)")
 */
export function buildVolunteerAdminEmail(v: IVolunteerApplication): RenderedVolunteerEmail {
  const img = new EmailImages();
  const supportEmail = process.env.CONTACT_EMAIL || process.env.VISITOR_REPLY_TO || "info@ensis.in";
  const supportPhone = "+91 9654900525";
  const submitted = fmtIstDate(v.createdAt);
  const year = new Date().getFullYear();
  const location = [v.city, v.state].filter(Boolean).join(", ");
  const availability = availabilitySummary(v);
  const crmUrl = `${(process.env.ADMIN_URL || "https://admin.ensis.in").replace(/\/+$/, "")}/volunteer-applications`;
  const photoLink = "";
  const idProofLink = "";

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
    <p style="margin:6px 0 0;font-family:${SERIF};font-size:25px;line-height:31px;font-weight:bold;color:${C.navyDeep};">New Volunteer <span style="color:${C.gold};">Registration</span></p>
    <p style="margin:2px 0 0;font-family:${SANS};font-size:13px;line-height:19px;color:${C.navy};">Applicant Profile, Verification Documents &amp; Next Steps</p>
    <p style="margin:14px 0 0;font-family:${SERIF};font-size:16px;line-height:21px;font-weight:bold;color:${C.navy};">Dear Admin Team,</p>
    <p style="margin:3px 0 0;font-family:${SANS};font-size:12px;line-height:18px;color:${C.text};"><b>${esc(v.name)}</b> from <b>${esc(location || v.city)}</b> has submitted a volunteer registration on the Ensis website. Please review the details and uploaded documents below.</p>`;

  const avatar =
    /^https:\/\//i.test(photoLink)
      ? `<img src="${esc(photoLink)}" width="96" height="106" alt="${esc(v.name)}" style="display:block;width:96px;height:106px;object-fit:cover;border-radius:8px;border:1px solid ${C.border};" />`
      : `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" valign="middle" width="96" height="106" bgcolor="#eef4ee" style="width:96px;height:106px;background-color:#eef4ee;border:1px solid ${C.greenBoxBorder};border-radius:8px;font-family:${SANS};font-size:28px;font-weight:bold;color:${C.green};">${esc(initialsOf(v.name))}</td></tr></table>`;

  const profileCard = `
    ${sectionHead(img, "hr/icons/users.png", "Volunteer Profile", C.navy, C.muted)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:10px;"><tr>
      <td width="106" valign="top" style="width:106px;padding-right:10px;">${avatar}</td>
      <td valign="top">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
          ${profileRow("hr/icons/user.png", esc(v.name), true)}
          ${profileRow("hr/icons/mail.png", `<a href="mailto:${esc(v.email)}" style="color:${C.navy};text-decoration:none;">${esc(v.email)}</a>`)}
          ${profileRow("hr/icons/phone.png", `<a href="tel:${esc(v.phone.replace(/\s+/g, ""))}" style="color:${C.navy};text-decoration:none;">${esc(v.phone)}</a>`)}
          ${profileRow("hr/icons/pin.png", esc(location || v.city))}
          ${profileRow("hr/icons/info.png", esc(v.occupation ? `${v.occupation}${v.organisation ? `, ${v.organisation}` : ""}` : v.organisation || ""))}
        </table>
      </td>
    </tr></table>`;

  const openBtn = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:10px;"><tr><td bgcolor="#0f4f36" style="background-color:#0f4f36;border-radius:7px;padding:8px 14px;"><a href="${esc(crmUrl)}" style="color:#ffffff;font-family:${SANS};font-size:11.5px;line-height:14px;font-weight:bold;text-decoration:none;white-space:nowrap;">Open in Admin Panel &rarr;</a></td></tr></table>`;

  const detailsCard = `
    ${sectionHead(img, "hr/icons/doc.png", "Registration Details", C.navy, C.muted)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;">
      ${appRow("hr/icons/doc.png", "Volunteer ID", esc(v.code))}
      ${appRow("hr/icons/target.png", "Preferred Role", esc(v.preferredRole || "Any Sewa Role"))}
      ${appRow("hr/icons/cal.png", "Submitted On", esc(submitted))}
      ${appRow("hr/icons/globe.png", "Source", "Ensis Website")}
      ${appRow("hr/icons/clock.png", "Status", statusPillHtml("Pending Verification", C.greenPillBg, C.greenPillText), true)}
    </table>
    ${openBtn}`;

  const fieldsList: { label: string; value: string }[] = [
    { label: "Date of Birth", value: fmtDob(v.dateOfBirth) },
    { label: "Gender", value: v.gender || "" },
    { label: "Blood Group", value: v.bloodGroup || "" },
    { label: "WhatsApp Number", value: v.whatsappPhone || "" },
    { label: "Address", value: [v.address, v.city, v.state, v.pincode].filter(Boolean).join(", ") },
    { label: "Languages Known", value: v.languagesKnown || "" },
    { label: "Skills", value: v.skills?.join(", ") || "" },
    { label: "Volunteer Areas", value: v.volunteerAreas?.join(", ") || "" },
    { label: "Availability", value: availability },
    { label: "Hours per Week", value: v.hoursPerWeek || "" },
    { label: "Schedule Preference", value: v.schedulePreference || "" },
    { label: "Emergency On-Call", value: yesNo(v.emergencyOnCall) },
    { label: "Field Cases", value: yesNo(v.canParticipateFieldCases) },
    { label: "Own Vehicle", value: yesNo(v.ownVehicle) },
    { label: "Volunteered Before", value: yesNo(v.volunteeredBefore) },
    { label: "Previous Org / Role", value: v.previousOrganisationRole || "" },
    {
      label: "Emergency Contact",
      value: v.emergencyContact?.name
        ? `${v.emergencyContact.name}${v.emergencyContact.relationship ? ` (${v.emergencyContact.relationship})` : ""} ${v.emergencyContact.phone || ""}`.trim()
        : "",
    },
    {
      label: "ID Proof",
      value: [v.idProofType, maskIdNumber(v.idProofNumber)].filter(Boolean).join(" • "),
    },
    { label: "Declaration Accepted", value: yesNo(v.declarationAccepted) },
  ].filter((item) => item.value);

  const infoCell = (f: { label: string; value: string } | undefined, side: "l" | "r") =>
    f
      ? `<td class="col" width="50%" valign="top" style="width:50%;padding:7px ${side === "l" ? "10px" : "0"} 7px ${side === "r" ? "10px" : "0"};border-bottom:1px solid ${C.borderLight};">
          <div style="font-family:${SANS};font-size:10.5px;line-height:14px;color:${C.label};">${esc(f.label)}</div>
          <div style="font-family:${SANS};font-size:12px;line-height:17px;font-weight:bold;color:${C.navy};padding-top:2px;">${esc(f.value)}</div>
        </td>`
      : `<td class="col hide-sm" width="50%" style="width:50%;border-bottom:1px solid ${C.borderLight};">&nbsp;</td>`;

  const pairs: string[] = [];
  for (let i = 0; i < fieldsList.length; i += 2) {
    pairs.push(`<tr>${infoCell(fieldsList[i], "l")}${infoCell(fieldsList[i + 1], "r")}</tr>`);
  }

  const infoCard = `
    ${sectionHead(img, "hr/icons/chart.png", "Submitted Application Details", C.navy, C.muted, "Everything submitted on the volunteer registration form:")}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;">${pairs.join("")}</table>`;

  const docLinks = [
    v.photograph ? `<b>Photograph:</b> Attached privately in Admin CRM (${esc(v.photograph.mimeType)})` : "",
    v.idProof ? `<b>ID Proof (${esc(v.idProofType || "Document")}):</b> Attached privately in Admin CRM (${esc(v.idProof.mimeType)})` : "",
  ].filter(Boolean);

  const leftCard = `
    ${sectionHead(img, "hr/icons/note-check.png", "Motivation & Documents", C.navy, C.muted)}
    ${v.motivation ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;border-collapse:separate;"><tr><td bgcolor="#fffaf0" style="background-color:#fffaf0;border:1px solid ${C.borderLight};border-left:3px solid ${C.gold};border-radius:8px;padding:10px 12px;font-family:${SANS};font-size:12px;line-height:18px;color:${C.text};">${esc(v.motivation)}</td></tr></table>` : ""}
    ${docLinks.length ? `<div style="padding-top:8px;">${tickList(img, docLinks, C.text, 11.5, 4)}</div>` : ""}`;

  const actionCard = `
    ${sectionHead(img, "hr/icons/bulb.png", "Verification Required", C.navy, C.muted, "", 15)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;border-collapse:separate;"><tr>
      <td width="42" valign="top" bgcolor="${C.greenBoxBg}" style="width:42px;background-color:${C.greenBoxBg};border:1px solid ${C.greenBoxBorder};border-right:0;border-radius:8px 0 0 8px;padding:10px 0 10px 10px;">${img.tag("hr/icons/circle-check.png", 26, 26, "")}</td>
      <td valign="top" bgcolor="${C.greenBoxBg}" style="background-color:${C.greenBoxBg};border:1px solid ${C.greenBoxBorder};border-left:0;border-radius:0 8px 8px 0;padding:10px 10px 10px 6px;">
        <div style="font-family:${SERIF};font-size:14.5px;line-height:19px;font-weight:bold;color:${C.navy};">Verify ID Proof &amp; Conduct Screening Call</div>
        <div style="font-family:${SANS};font-size:11px;line-height:16px;color:${C.text};padding-top:3px;">Review the photograph and ID proof, then schedule a brief screening call with <b>${esc(v.name)}</b> before activating the profile.</div>
      </td>
    </tr></table>`;

  const adminSteps: StepItem[] = [
    { icon: "hr/icons/doc.png", title: "Verify Documents", text: "Check the photograph and ID proof against the details submitted." },
    { icon: "hr/icons/users.png", title: "Screening Call", text: "Call the volunteer to confirm their interest, skills and availability." },
    { icon: "hr/icons/note-check.png", title: "Approve Profile", text: "Activate or update the volunteer record in Admin CRM." },
    { icon: "hr/icons/cal.png", title: "Onboard & Assign", text: "Share orientation guidelines and assign the first sewa opportunity." },
  ];

  const adminImportant = [
    "Verify that the ID proof matches the applicant's name and submitted details.",
    "Approve the volunteer only after completing the screening call.",
    "ID proof and personal contact details are confidential — for authorised staff only.",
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
        `${sectionHead(img, "hr/icons/cal.png", "Onboarding Workflow", C.navy, C.muted)}<div style="padding-top:10px;">${stepCards(adminSteps, img, C.cardBg, C.border, C.navy, C.muted, C.gold)}</div>`,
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
        <p style="margin:6px 0 0;font-family:${SANS};font-size:11px;line-height:16px;color:${C.muted};">Reply directly to this email to reach ${esc(v.name)}, or contact the volunteer desk below.</p>
        ${supportRows(img, C.navy, supportEmail, supportPhone)}`,
        "43%"
      )
    )}
    <tr><td class="pad" style="padding:6px 24px 12px;font-family:${SANS};color:${C.text};font-size:12.5px;line-height:19px;">
      <p style="margin:0;">Warm regards,</p>
      <p style="margin:2px 0 0;font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:${C.navy};">Website Operations Team</p>
      <p style="margin:0;font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:${C.navy};">Ensis &nbsp;<span style="color:${C.gold};font-weight:normal;">&mdash;&mdash;&mdash;</span></p>
    </td></tr>
    ${footerBar(year)}`;

  const subject = `New Volunteer Registration Received: ${v.name} – ${location || v.city} (${v.code})`;
  const text = [
    "Dear Admin Team,",
    "",
    `${v.name} (${location || v.city}) has registered as a volunteer on Ensis.`,
    "",
    `Volunteer ID: ${v.code}`,
    `Email: ${v.email}`,
    `Phone: ${v.phone}`,
    `Preferred Role: ${v.preferredRole || "Any Sewa Role"}`,
    `Submitted On: ${submitted}`,
    ...fieldsList.map((f) => `${f.label}: ${f.value}`),
    ...(photoLink ? [`Photograph: ${photoLink}`] : []),
    ...(idProofLink ? [`ID Proof: ${idProofLink}`] : []),
    "",
    `Open in Admin Panel: ${crmUrl}`,
  ].join("\n");

  return { subject, html: emailShell(subject, body), text, attachments: img.list };
}

/**
 * Volunteer Activation Email ("Your Ensis Volunteer Profile Is Approved – MV-...")
 */
export function buildVolunteerActivatedEmail(v: IVolunteerApplication): RenderedVolunteerEmail {
  const img = new EmailImages();
  const firstName = v.name.trim() || "Volunteer";
  const supportEmail = process.env.CONTACT_EMAIL || process.env.VISITOR_REPLY_TO || "info@ensis.in";
  const supportPhone = "+91 9654900525";
  const year = new Date().getFullYear();

  const items = [
    `<b>Volunteer ID:</b> ${esc(v.code)}`,
    `<b>Preferred Role:</b> ${esc(v.preferredRole || "Field Volunteer")}`,
    `<b>City:</b> ${esc(v.city)}`,
    "<b>Status:</b> Approved &amp; Verified",
  ];

  const body = `
    <tr><td style="padding:0;font-size:0;line-height:0;">${img.tag("visitor/header.jpg", W - 2, "auto", "Ensis — Volunteer Activated", "border-top-left-radius:13px;border-top-right-radius:13px;")}</td></tr>
    <tr><td bgcolor="${K.title}" style="background-color:${K.title};padding:10px 20px;text-align:center;">
      <span style="font-family:${SERIF};font-size:15px;line-height:20px;font-weight:bold;color:#ffffff;letter-spacing:0.6px;">VOLUNTEER PROFILE ACTIVATED</span>
    </td></tr>
    ${spacer(12)}
    ${bodyRow(
      cdCard(
        `<p style="margin:0;font-family:${SERIF};font-size:19px;line-height:25px;color:${K.title};">Dear <b>${esc(firstName)}</b>,</p>
         <p style="margin:6px 0 0;font-family:${SANS};font-size:12.5px;line-height:19px;color:${K.text};">Namaste! Your volunteer profile with <b>Ensis</b> (Volunteer ID: <b>${esc(v.code)}</b>) has been verified and activated. Thank you for stepping forward to support families with dignity and care.</p>
         <div style="padding-top:10px;">${tickList(img, items, K.text, 12, 4)}</div>`,
        "100%",
        "16px 18px"
      )
    )}
    ${bodyRow(
      cdCard(
        `${sectionHead(img, "hr/icons/headset.png", "Volunteer Support Desk", K.title, K.sub, "", 16, 28)}
        <p style="margin:6px 0 0;font-family:${SANS};font-size:11.5px;line-height:16px;color:${K.sub};">Our coordinator will connect with you for upcoming sewa opportunities in your area.</p>
        ${supportRows(img, K.text, supportEmail, supportPhone)}`,
        "100%"
      )
    )}
    ${footerBar(year)}`;

  const subject = `Your Ensis Volunteer Profile Is Now Active – ${v.code}`;
  const text = [
    `Dear ${firstName},`,
    "",
    `Namaste! Your volunteer profile with Ensis (${v.code}) has been verified and approved.`,
    `Preferred Role: ${v.preferredRole || "Field Volunteer"}`,
    `City: ${v.city}`,
    "",
    `Support: ${supportEmail} | ${supportPhone}`,
    "Team Ensis",
  ].join("\n");

  return { subject, html: emailShell(subject, body), text, attachments: img.list };
}

