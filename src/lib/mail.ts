import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { site } from "@/data/site";

/**
 * Outgoing email over SMTP (Gmail, Zoho, Hostinger, Office 365, ...).
 * Configured with SMTP_* variables in .env; when they are missing, sending is
 * skipped and callers show a clear message instead.
 */
const globalForMail = globalThis as unknown as { _mailer?: Transporter };

export const isMailConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

function mailer() {
  if (!globalForMail._mailer) {
    const port = Number(process.env.SMTP_PORT || 587);
    globalForMail._mailer = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return globalForMail._mailer;
}

/** Address emails are sent from, e.g. "M.V.TECHNICS <support@mvtechnics.in>". */
const fromAddress = () => process.env.MAIL_FROM || `${site.name} <${process.env.SMTP_USER}>`;

/** Where new enquiry / application notifications go. */
export const notifyAddress = (fallback?: string) =>
  process.env.NOTIFY_EMAIL || fallback || process.env.SMTP_USER || "";

export async function sendMail(opts: {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}) {
  if (!isMailConfigured()) throw new Error("Email is not configured (SMTP settings missing in .env).");
  await mailer().sendMail({
    from: fromAddress(),
    ...opts,
    // Subjects can contain visitor input; never let it add header lines.
    subject: opts.subject.replace(/[\r\n]+/g, " ").slice(0, 200),
  });
}

/** Public base URL used for links in emails. */
export const siteUrl = () => (process.env.SITE_URL || site.url).replace(/\/+$/, "");

/* ---------------- Templates ---------------- */

const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Escapes user text and keeps its line breaks. */
const para = (v: string) => escapeHtml(v).replace(/\r?\n/g, "<br>");

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0b1220">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#0b1220;padding:22px 28px;color:#ffffff;font-size:20px;font-weight:bold">M.V.<span style="color:#1f7bf0">TECHNICS</span></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:20px;color:#0b1220">${escapeHtml(title)}</h1>
${body}
</td></tr>
<tr><td style="padding:16px 28px;background:#f8fafc;color:#64748b;font-size:12px">${escapeHtml(site.name)} · ${escapeHtml(site.address.full)}</td></tr>
</table></td></tr></table></body></html>`;
}

function detailRows(rows: [string, string][]) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;font-size:14px;border-collapse:collapse">${rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#64748b;white-space:nowrap;vertical-align:top">${escapeHtml(k)}</td><td style="padding:6px 0">${para(v)}</td></tr>`,
    )
    .join("")}</table>`;
}

const quoteBlock = (text: string) =>
  `<div style="margin-top:16px;padding:14px 16px;background:#f8fafc;border-left:3px solid #1f7bf0;border-radius:8px;font-size:14px;line-height:1.6">${para(text)}</div>`;

type EnquiryMail = {
  type: "contact" | "quote";
  name: string;
  email: string;
  subject: string;
  phone: string;
  product: string;
  message: string;
};

const kind = (e: EnquiryMail) => (e.type === "quote" ? "Quote request" : "Contact message");

/** Notification to the company about a new enquiry. */
export function enquiryNotification(e: EnquiryMail, adminUrl: string) {
  const subject = `New ${kind(e).toLowerCase()}: ${e.subject}`;
  const rows: [string, string][] = [
    ["Name", e.name],
    ["Email", e.email],
    ["Phone", e.phone],
    ["Product", e.product],
    ["Subject", e.subject],
  ];
  const html = layout(
    `New ${kind(e).toLowerCase()} from the website`,
    `${detailRows(rows)}${e.message ? quoteBlock(e.message) : ""}
<p style="margin:24px 0 0"><a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#0a5ce0;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:999px;font-weight:bold;font-size:14px">Open in admin panel</a></p>`,
  );
  const text = `${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n")}\n\n${e.message}\n\nOpen in admin panel: ${adminUrl}`;
  return { subject, html, text };
}

/** Automatic "we received your message" email to the customer. */
export function enquiryConfirmation(e: EnquiryMail, phone: string) {
  const subject = `We received your ${e.type === "quote" ? "quote request" : "message"} – ${site.name}`;
  const intro = `Dear ${e.name},\n\nThank you for contacting ${site.name}. We have received your ${
    e.type === "quote" ? "quotation request" : "message"
  } and our team will get back to you shortly.`;
  const html = layout(
    "Thank you for contacting us",
    `<p style="font-size:14px;line-height:1.6;margin:0">${para(intro)}</p>
${quoteBlock(`${e.subject}${e.product ? `\nProduct: ${e.product}` : ""}${e.message ? `\n\n${e.message}` : ""}`)}
<p style="font-size:14px;line-height:1.6;margin:20px 0 0">${
      phone ? `For urgent requirements, call us at ${escapeHtml(phone)}.<br>` : ""
    }Regards,<br>${escapeHtml(site.name)}</p>`,
  );
  const text = `${intro}\n\nYour message:\n${e.subject}\n${e.message}\n\n${
    phone ? `For urgent requirements, call us at ${phone}.\n` : ""
  }Regards,\n${site.name}`;
  return { subject, html, text };
}

/** Admin's reply to a customer enquiry. */
export function enquiryReply(e: { name: string; subject: string; message: string }, reply: string) {
  const subject = `Re: ${e.subject}`;
  const html = layout(
    subject,
    `<p style="font-size:14px;line-height:1.6;margin:0">Dear ${escapeHtml(e.name)},</p>
<p style="font-size:14px;line-height:1.6;margin:12px 0 0">${para(reply)}</p>
<p style="font-size:14px;line-height:1.6;margin:20px 0 0">Regards,<br>${escapeHtml(site.name)}</p>
<p style="margin:24px 0 6px;font-size:12px;color:#64748b">Your original message:</p>
${quoteBlock(e.message || e.subject)}`,
  );
  const text = `Dear ${e.name},\n\n${reply}\n\nRegards,\n${site.name}\n\n--- Your original message ---\n${e.message || e.subject}`;
  return { subject, html, text };
}

/** Notification to the company about a new job application. */
export function applicationNotification(
  a: { name: string; email: string; phone: string; jobTitle: string; message: string },
  adminUrl: string,
) {
  const subject = `New job application: ${a.jobTitle} – ${a.name}`;
  const rows: [string, string][] = [
    ["Position", a.jobTitle],
    ["Name", a.name],
    ["Email", a.email],
    ["Phone", a.phone],
  ];
  const html = layout(
    "New job application",
    `${detailRows(rows)}${a.message ? quoteBlock(a.message) : ""}
<p style="margin:24px 0 0"><a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#0a5ce0;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:999px;font-weight:bold;font-size:14px">View CV in admin panel</a></p>`,
  );
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${a.message}\n\nView CV: ${adminUrl}`;
  return { subject, html, text };
}
