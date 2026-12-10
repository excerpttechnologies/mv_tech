"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Field } from "./QuoteModal";
import { readApiResult } from "@/lib/api-result";

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, type: "contact" }),
      });
      const result = await readApiResult(res);
      if (!result.ok) throw new Error(result.error);
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  if (status === "sent") {
    return (
      <div className="card p-10 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-brand-600" />
        <h3 className="heading-md mt-4 text-ink-900">Message sent</h3>
        <p className="mt-2 text-slate-600">
          Thank you for reaching out. We will get back to you as soon as possible.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:border-slate-300"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={`card grid gap-4 p-6 sm:grid-cols-2 sm:p-8 ${compact ? "" : "lg:p-10"}`}
    >
      <Field label="Your Name" name="name" required autoComplete="name" placeholder="Your name here" />
      <Field
        label="Your Email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="Your email here"
      />
      <Field label="Your Subject" name="subject" required placeholder="Your subject here" />
      <Field
        label="Contact Number"
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="Your phone here"
      />
      <div className="sm:col-span-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
          Message <span className="text-brand-600">*</span>
          <textarea
            name="message"
            rows={5}
            required
            placeholder="Tell us a few words"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-normal normal-case tracking-normal text-ink-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
          />
        </label>
      </div>
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
      {status === "error" && (
        <p className="text-sm text-red-600 sm:col-span-2">{error}</p>
      )}
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "sending"}
          className="group inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgb(10_92_224/0.7)] transition hover:-translate-y-0.5 hover:bg-brand-700 disabled:opacity-60"
        >
          {status === "sending" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          )}
          Send Message
        </button>
      </div>
    </form>
  );
}
