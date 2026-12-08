import { isRich, renderHtml, renderPlain, type TemplateVars } from "../../modules/messageTemplates/messageTemplates.render";

/**
 * A plain branded email for the "simple" career templates (admin: Message Templates): the admin's subject and message in a
 * navy Ensis frame. Table layout with inline styles so it reads the same in Gmail, Outlook and phone mail apps.
 */

const NAVY = "#06215c";
const GOLD = "#d9941a";
const FONT = "'Poppins','Helvetica Neue',Helvetica,Arial,sans-serif";

export const buildSimpleEmail = (copy: Record<string, string>, vars: TemplateVars) => {
  const subject = renderPlain(copy.subject ?? "", vars);
  const pStyle = `margin:0 0 14px 0;font-family:${FONT};font-size:15px;line-height:1.6;color:#1b2f63`;
  // formatted text (rich text editor): one block whose paragraphs are blank lines; plain text: blank lines separate paragraphs
  const paragraphs = isRich(copy.body ?? "")
    ? `<p style="${pStyle}">${renderHtml(copy.body ?? "", vars, { strong: `color:${NAVY}`, paragraphs: "blank" })}</p>`
    : String(copy.body ?? "")
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => `<p style="${pStyle}">${renderHtml(p, vars, { strong: `color:${NAVY}` })}</p>`)
        .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <title>${renderHtml(copy.subject ?? "", vars)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f6fb">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f6fb"><tr><td align="center" style="padding:24px 12px">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:#ffffff;border-radius:12px;overflow:hidden">
      <tr><td style="background:${NAVY};padding:20px 28px;font-family:${FONT};font-size:20px;font-weight:700;color:#ffffff">En<span style="color:${GOLD}">sis</span></td></tr>
      <tr><td height="4" style="height:4px;line-height:4px;font-size:1px;background:${GOLD}">&nbsp;</td></tr>
      <tr><td style="padding:28px 28px 14px 28px">${paragraphs}</td></tr>
      <tr><td style="padding:14px 28px 22px 28px;border-top:1px solid #e4e8f1;font-family:${FONT};font-size:12px;line-height:1.5;color:#6b7699">Ensis · This email was sent by our recruitment team.</td></tr>
    </table>
  </td></tr></table>
</body>
</html>`;

  return { subject, html, text: renderPlain(copy.body ?? "", vars, true) };
};
