"use client";

import Link from "next/link";
import { useActionState, useTransition, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import type { Job } from "@/lib/careers";
import { saveJob } from "@/app/admin/actions";
import { Card, FieldLabel, Notice, inputClass, primaryButton, secondaryButton } from "./ui";

const jobTypes = ["Full-time", "Part-time", "Contract", "Internship", "Apprenticeship"];

export default function JobForm({ job }: { job?: Job }) {
  const [state, formAction] = useActionState(saveJob.bind(null, job?.id ?? null), undefined);
  const [pending, startTransition] = useTransition();

  // Submit manually so the form keeps what was typed when validation fails.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-3">
      <Card className="space-y-5 p-5 sm:p-6 lg:col-span-2">
        {state?.error && <Notice tone="red">{state.error}</Notice>}

        <FieldLabel label="Job title" required>
          <input
            name="title"
            required
            maxLength={120}
            defaultValue={job?.title}
            placeholder="e.g. CNC Machine Operator"
            className={inputClass}
          />
        </FieldLabel>

        <FieldLabel label="Job description" required hint="What the role involves. Line breaks are kept.">
          <textarea
            name="description"
            required
            rows={7}
            maxLength={6000}
            defaultValue={job?.description}
            className={inputClass}
          />
        </FieldLabel>

        <FieldLabel label="Requirements" hint="One requirement per line.">
          <textarea
            name="requirements"
            rows={5}
            maxLength={4000}
            defaultValue={job?.requirements.join("\n")}
            placeholder={"ITI / Diploma in Mechanical Engineering\nExperience with Fanuc controls"}
            className={inputClass}
          />
        </FieldLabel>
      </Card>

      <div className="space-y-6">
        <Card className="space-y-5 p-5 sm:p-6">
          <FieldLabel label="Department">
            <input
              name="department"
              maxLength={80}
              defaultValue={job?.department}
              placeholder="e.g. Production"
              className={inputClass}
            />
          </FieldLabel>
          <FieldLabel label="Location">
            <input
              name="location"
              maxLength={120}
              defaultValue={job?.location ?? "Bangalore"}
              className={inputClass}
            />
          </FieldLabel>
          <FieldLabel label="Employment type">
            <select name="type" defaultValue={job?.type ?? "Full-time"} className={inputClass}>
              {jobTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </FieldLabel>
          <FieldLabel label="Experience">
            <input
              name="experience"
              maxLength={80}
              defaultValue={job?.experience}
              placeholder="e.g. 2–5 years"
              className={inputClass}
            />
          </FieldLabel>
        </Card>

        <Card className="p-5 sm:p-6">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              name="active"
              defaultChecked={job ? job.active : true}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-brand-600"
            />
            <span>
              <span className="block text-sm font-medium text-ink-900">Open for applications</span>
              <span className="block text-xs text-slate-500">Only open positions are shown on the career page.</span>
            </span>
          </label>
        </Card>

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={pending} className={primaryButton}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {job ? "Save changes" : "Publish job"}
          </button>
          <Link href="/admin/careers" className={secondaryButton}>
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}
