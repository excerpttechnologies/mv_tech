"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  MapPin,
  X,
} from "lucide-react";
import type { Job } from "@/lib/careers";
import { Field } from "@/components/forms/QuoteModal";
import { Stagger, StaggerItem } from "@/components/ui/Reveal";
import { readApiResult } from "@/lib/api-result";

type Target = { id: string; title: string } | null;

export default function CareerOpenings({ jobs, email }: { jobs: Job[]; email: string }) {
  const [target, setTarget] = useState<Target>(null);
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);

  const close = useCallback(() => setOpen(false), []);

  const apply = (t: Target) => {
    setTarget(t);
    setSession((s) => s + 1);
    setOpen(true);
  };

  return (
    <>
      {jobs.length > 0 ? (
        // Centred: a single opening gets one wide card, several sit two per row.
        <Stagger className="mt-10 flex flex-wrap justify-center gap-6" stagger={0.08}>
          {jobs.map((job) => (
            <StaggerItem
              key={job.id}
              className={jobs.length === 1 ? "w-full max-w-3xl" : "w-full lg:w-[calc(50%-0.75rem)] lg:max-w-[640px]"}
            >
              <JobCard job={job} onApply={() => apply({ id: job.id, title: job.title })} />
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        <div className="mx-auto mt-12 max-w-xl rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-brand-600" />
          <p className="mt-4 font-display text-lg font-semibold text-ink-900">
            No open positions right now
          </p>
          <p className="mt-2 text-sm text-slate-600">
            We are always happy to hear from talented people. Send us your CV and we will contact
            you when a suitable role opens up{email ? <> or email it to {email}</> : null}.
          </p>
        </div>
      )}

      <div className="mt-10 text-center">
        <button
          type="button"
          onClick={() => apply(null)}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-600 hover:text-brand-700"
        >
          <FileText className="h-4 w-4" />
          Send a general application
        </button>
      </div>

      <ApplyModal key={session} open={open} target={target} onClose={close} />
    </>
  );
}

function JobCard({ job, onApply }: { job: Job; onApply: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const meta = [
    job.location && { icon: MapPin, text: job.location },
    job.type && { icon: Clock, text: job.type },
    job.experience && { icon: Briefcase, text: job.experience },
  ].filter(Boolean) as { icon: typeof MapPin; text: string }[];

  return (
    <article className="flex h-full flex-col rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:border-brand-300 hover:shadow-md sm:p-7">
      {job.department && (
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
          {job.department}
        </span>
      )}
      <h3 className="mt-2 font-display text-xl font-semibold text-ink-900">{job.title}</h3>
      {meta.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {meta.map(({ icon: Icon, text }) => (
            <span
              key={text}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
            >
              <Icon className="h-3.5 w-3.5 text-brand-600" />
              {text}
            </span>
          ))}
        </div>
      )}
      {job.description && (
        <p
          className={`mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 ${
            expanded ? "" : "line-clamp-3"
          }`}
        >
          {job.description}
        </p>
      )}
      {expanded && job.requirements.length > 0 && (
        <ul className="mt-4 space-y-2">
          {job.requirements.map((r, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              {r}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
        {job.description.length > 160 || job.requirements.length > 0 ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-sm font-semibold text-slate-600 hover:text-brand-700"
          >
            {expanded ? "Show less" : "View details"}
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onApply}
          className="group inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-700"
        >
          Apply now
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
        </button>
      </div>
      </div>
    </article>
  );
}

type Status = "idle" | "sending" | "sent" | "error";

function ApplyModal({ open, target, onClose }: { open: boolean; target: Target; onClose: () => void }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const file = data.get("resume");
    if (file instanceof File && file.size > 5 * 1024 * 1024) {
      setStatus("error");
      setError("Your CV is larger than 5 MB. Please upload a smaller file.");
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/careers/apply", { method: "POST", body: data });
      const result = await readApiResult(res);
      if (!result.ok) throw new Error(result.error);
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-title"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[92vh] w-full max-w-lg overflow-x-hidden overflow-y-auto overscroll-contain rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            <div className="relative overflow-hidden bg-ink-900 px-6 py-6 text-white sm:px-8">
              <div className="absolute inset-0 grid-bg opacity-40" />
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-600/40 blur-3xl" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-brand-400">Apply now</p>
                  <h2 id="apply-title" className="heading-md mt-2">
                    {target ? target.title : "General application"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="rounded-full border border-white/20 p-2 transition-colors hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="px-6 py-6 sm:px-8">
              {status === "sent" ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-14 w-14 text-brand-600" />
                  <h3 className="heading-md mt-4 text-ink-900">Application received</h3>
                  <p className="mt-2 text-slate-600">
                    Thank you for your interest. Our team will review your CV and get back to you.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input type="hidden" name="jobId" value={target?.id ?? ""} />
                  <Field label="Your Name" name="name" required autoComplete="name" />
                  <Field label="Phone Number" name="phone" type="tel" required autoComplete="tel" />
                  <div className="sm:col-span-2">
                    <Field label="Your Email" name="email" type="email" required autoComplete="email" />
                  </div>
                  <div className="sm:col-span-2">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Your CV <span className="text-brand-600">*</span>
                    </span>
                    <label className="mt-1.5 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 transition hover:border-brand-500 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15">
                      <FileText className="h-5 w-5 shrink-0 text-brand-600" />
                      <span className="min-w-0 truncate">{fileName || "Choose a PDF, DOC or DOCX file (max 5 MB)"}</span>
                      <input
                        type="file"
                        name="resume"
                        required
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Message
                      <textarea
                        name="message"
                        rows={3}
                        placeholder="Tell us a little about yourself"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-normal normal-case tracking-normal text-ink-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
                      />
                    </label>
                  </div>
                  {/* Honeypot: bots fill this, humans never see it */}
                  <input
                    type="text"
                    name="company_website"
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                  />
                  {status === "error" && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
                  <div className="flex items-center gap-3 sm:col-span-2">
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                    >
                      {status === "sending" && <Loader2 className="h-4 w-4 animate-spin" />}
                      Submit application
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
                    >
                      Close
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
