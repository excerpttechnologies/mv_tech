import { NextResponse, after } from "next/server";
import { isDbConfigured } from "@/lib/db";
import { getContactInfo } from "@/lib/settings";
import { applicationNotification, isMailConfigured, notifyAddress, sendMail, siteUrl } from "@/lib/mail";
import { createApplication, getOpenJob } from "@/lib/careers";
import { UploadError, deleteFile, storeUpload, type StoredFile } from "@/lib/media";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const text = (v: FormDataEntryValue | null, max = 2000) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

/** Job application with CV upload (multipart/form-data). */
export async function POST(req: Request) {
  if (!rateLimit(`apply:${clientIp(req.headers)}`, 5, 10 * 60 * 1000).ok) {
    return fail("Too many applications. Please try again in a few minutes.", 429);
  }
  if (!isDbConfigured()) return fail("Applications are not available right now.", 503);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Invalid request.");
  }
  // Honeypot
  if (text(form.get("company_website"))) return NextResponse.json({ ok: true });

  const name = text(form.get("name"), 120);
  const email = text(form.get("email"), 200);
  const phone = text(form.get("phone"), 40);
  const message = text(form.get("message"));
  const jobId = text(form.get("jobId"), 40);

  if (!name || !email || !phone) return fail("Please fill in your name, email and phone number.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Please enter a valid email address.");

  const job = jobId ? await getOpenJob(jobId) : null;
  if (jobId && !job) return fail("This position is no longer open.");

  const resumeFile = form.get("resume");
  if (!(resumeFile instanceof File) || resumeFile.size === 0) return fail("Please attach your CV.");

  let resume: StoredFile | null = null;
  try {
    resume = await storeUpload(resumeFile, "resume");
    const application = {
      jobId: job?.id ?? null,
      jobTitle: job?.title ?? "General application",
      name,
      email,
      phone,
      message,
      resume,
    };
    await createApplication(application);
    if (isMailConfigured()) {
      after(async () => {
        const contact = await getContactInfo();
        const to = notifyAddress(contact.careerEmail);
        if (!to) return;
        const m = applicationNotification(application, `${siteUrl()}/admin/applications`);
        await sendMail({ to, replyTo: email, ...m }).catch((err) =>
          console.error("[careers] notification email failed", err),
        );
      });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (resume) await deleteFile(resume.id);
    if (err instanceof UploadError) {
      return fail(err.message);
    }
    console.error("[careers] application failed", err);
    return fail("We could not submit your application right now. Please email us your CV.", 502);
  }
}
