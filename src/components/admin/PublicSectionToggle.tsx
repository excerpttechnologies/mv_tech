"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BriefcaseBusiness, Lightbulb, UsersRound } from "lucide-react";
import { setPublicSectionEnabled } from "@/app/admin/actions";

type SectionKey = "innovation" | "industry" | "career";

export default function PublicSectionToggle({
  section,
  label,
  description,
  enabled,
}: {
  section: SectionKey;
  label: string;
  description: string;
  enabled: boolean;
}) {
  const router = useRouter();
  const [isEnabled, setIsEnabled] = useState(enabled);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const Icon =
    section === "innovation"
      ? Lightbulb
      : section === "industry"
        ? UsersRound
        : BriefcaseBusiness;

  function handleToggle() {
    const nextValue = !isEnabled;
    setError("");

    startTransition(async () => {
      try {
        await setPublicSectionEnabled(section, nextValue);
        setIsEnabled(nextValue);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update setting.");
      }
    });
  }

  const iconStyle =
    section === "innovation"
      ? "bg-emerald-100 text-emerald-600"
      : section === "industry"
        ? "bg-indigo-100 text-indigo-600"
        : "bg-red-100 text-red-500";

  return (
    <div className="flex min-h-[112px] items-center justify-between gap-5 rounded-xl border border-slate-200 bg-white px-5 py-5 shadow-[0_1px_2px_rgb(15_23_42/0.03)] sm:px-6">
      <div className="flex min-w-0 items-center gap-5">
        <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${iconStyle}`}>
          <Icon className="h-7 w-7" strokeWidth={2} />
        </span>

        <div className="min-w-0">
          <h3 className="font-display text-[17px] font-bold text-slate-950">{label}</h3>
          <p className="mt-1 text-[13px] leading-5 text-slate-500">{description}</p>
          <p className="mt-2 flex items-center gap-1.5 text-[13px] font-medium">
            <span className={`h-2 w-2 rounded-full ${isEnabled ? "bg-emerald-500" : "bg-slate-400"}`} />
            <span className={isEnabled ? "text-emerald-600" : "text-slate-500"}>
              Status: {isEnabled ? "Enabled" : "Disabled"}
            </span>
          </p>
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span
          className={`inline-flex h-6 min-w-12 items-center justify-center rounded-full px-2 text-[11px] font-bold ${
            isEnabled ? "bg-emerald-500 text-white" : "bg-slate-300 text-slate-600"
          }`}
        >
          {isEnabled ? "ON" : "OFF"}
        </span>
        <button
          type="button"
          role="switch"
          aria-label={`${label} visibility`}
          aria-checked={isEnabled}
          disabled={pending}
          onClick={handleToggle}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
            isEnabled ? "bg-emerald-500" : "bg-slate-300"
          }`}
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
              isEnabled ? "left-6" : "left-1"
            }`}
          />
        </button>
      </div>
    </div>
  );
}
