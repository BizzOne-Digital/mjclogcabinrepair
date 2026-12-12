import "server-only";

export function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type InquiryEmail = {
  name: string;
  email: string;
  phone: string;
  location: string;
  service: string;
  contactMethod: string;
  message: string;
};

/** Optional owner notification. Never throws: the inquiry is already saved in MongoDB. */
export async function notifyNewInquiry(i: InquiryEmail): Promise<boolean> {
  if (!isSmtpConfigured()) return false;
  try {
    const nodemailer = await import("nodemailer");
    const port = Number(process.env.SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    const rows: [string, string][] = [
      ["Name", i.name],
      ["Email", i.email],
      ["Phone", i.phone],
      ["Location", i.location],
      ["Service", i.service],
      ["Preferred contact", i.contactMethod],
    ];
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: process.env.CONTACT_RECEIVER || "mjclogcabinrepair@aol.com",
      replyTo: i.email,
      subject: `New quote request: ${i.service} (${i.location})`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\nProject description:\n${i.message}`,
      html: `<h2>New quote request</h2><table>${rows
        .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0"><b>${k}</b></td><td>${esc(v)}</td></tr>`)
        .join("")}</table><p><b>Project description</b></p><p style="white-space:pre-wrap">${esc(i.message)}</p>`,
    });
    return true;
  } catch (err) {
    console.error("[email] notification failed:", (err as Error).message);
    return false;
  }
}
