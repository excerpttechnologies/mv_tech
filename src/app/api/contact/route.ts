import { NextResponse, after } from "next/server";
import { isDbConfigured } from "@/lib/db";
import { saveEnquiry } from "@/lib/enquiries";
import { getContactInfo } from "@/lib/settings";
import {
  enquiryConfirmation,
  enquiryNotification,
  isMailConfigured,
  notifyAddress,
  sendMail,
  siteUrl,
} from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/**
 * Receives contact-form and quotation requests.
 *
 * Delivery: every submission is saved to MongoDB (shown under Admin → Enquiries).
 * When SMTP is configured, the company gets a notification email and the
 * visitor gets an automatic confirmation.
 * If CONTACT_WEBHOOK_URL is set (e.g. a Formspree / Zapier / Make / Google Apps
 * Script endpoint), the payload is also forwarded there as JSON.
 */
type Payload = {
  type?: "contact" | "quote";
  name?: string;
  email?: string;
  subject?: string;
  phone?: string;
  mobile?: string;
  product_name?: string;
  message?: string;
  company_website?: string; // honeypot
};

const clean = (v: unknown, max = 2000) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

export async function POST(req: Request) {
  if (!rateLimit(`contact:${clientIp(req.headers)}`, 8, 10 * 60 * 1000).ok) {
    return NextResponse.json(
      { ok: false, error: "Too many messages. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: silently accept bot submissions without doing anything.
  if (clean(body.company_website)) {
    return NextResponse.json({ ok: true });
  }

  const data = {
    type: body.type === "quote" ? ("quote" as const) : ("contact" as const),
    name: clean(body.name, 120),
    email: clean(body.email, 200),
    subject: clean(body.subject, 200),
    phone: clean(body.phone || body.mobile, 40),
    product: clean(body.product_name, 120),
    message: clean(body.message),
  };

  if (!data.name || !data.email || !data.subject) {
    return NextResponse.json(
      { ok: false, error: "Please fill in all required fields." },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  let saved = false;
  let enquiryId = "";
  if (isDbConfigured()) {
    try {
      enquiryId = await saveEnquiry(data);
      saved = true;
    } catch (err) {
      console.error("[contact] could not save enquiry", err);
    }
  }

  let forwarded = false;
  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, receivedAt: new Date().toISOString() }),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
      forwarded = true;
    } catch (err) {
      console.error("[contact] webhook failed", err);
    }
  }

  const mail = isMailConfigured();
  const contact = mail ? await getContactInfo() : null;
  const adminTo = notifyAddress(contact?.emails[0]);
  const adminUrl = `${siteUrl()}/admin/enquiries${enquiryId ? `#${enquiryId}` : ""}`;
  const notify = () => sendMail({ to: adminTo, replyTo: data.email, ...enquiryNotification(data, adminUrl) });

  // Database down: the notification email becomes the delivery itself.
  let emailed = false;
  if (!saved && !forwarded && mail && adminTo) {
    try {
      await notify();
      emailed = true;
    } catch (err) {
      console.error("[contact] notification email failed", err);
    }
  }

  if (!saved && !forwarded && !emailed) {
    if (!isDbConfigured() && !webhook && !mail) {
      // Nothing configured yet (local development): keep the old behaviour.
      console.log("[contact] new submission", data);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json(
      { ok: false, error: "We could not send your message right now. Please email us directly." },
      { status: 502 },
    );
  }

  if (mail) {
    // Send the remaining emails after responding so the visitor is not kept waiting.
    after(async () => {
      if (!emailed && adminTo) {
        await notify().catch((err) => console.error("[contact] notification email failed", err));
      }
      const confirmation = enquiryConfirmation(data, contact?.phones[0]?.label ?? "");
      await sendMail({ to: data.email, replyTo: contact?.emails[0], ...confirmation }).catch((err) =>
        console.error("[contact] confirmation email failed", err),
      );
    });
  }

  return NextResponse.json({ ok: true });
}
