import type { ReactNode } from "react";
import { CheckCircle2, CircleAlert, Inbox } from "lucide-react";

/** Shared admin-panel primitives. Every admin page is built from these. */

export const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-ink-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15";

/** Layered, soft card surface used across the panel. */
export const cardSurface =
  "rounded-2xl bg-white ring-1 ring-slate-900/[0.06] shadow-[0_1px_2px_rgb(16_24_40/0.04),0_4px_16px_-4px_rgb(16_24_40/0.06)]";

export function PageHeader({
  title,
  text,
  actions,
}: {
  title: string;
  text?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink-900 sm:text-[1.75rem]">{title}</h1>
        {text && <p className="mt-1 text-sm text-slate-500">{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`${cardSurface} ${className}`}>{children}</div>;
}

/** Card with a titled header row (optional action on the right). */
export function Panel({
  title,
  action,
  children,
  className = "",
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={`overflow-hidden ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h2 className="font-display font-semibold text-ink-900">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  );
}

export function FieldLabel({
  label,
  hint,
  required,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-ink-900">
        {label}
        {required && <span className="text-brand-600"> *</span>}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

const badgeTones = {
  green: { box: "bg-brand-50 text-brand-700 ring-brand-600/20", dot: "bg-brand-500" },
  slate: { box: "bg-slate-100 text-slate-600 ring-slate-500/15", dot: "bg-slate-400" },
  amber: { box: "bg-amber-50 text-amber-700 ring-amber-600/20", dot: "bg-amber-500" },
  blue: { box: "bg-sky-50 text-sky-700 ring-sky-600/20", dot: "bg-sky-500" },
};

export function Badge({ tone = "slate", children }: { tone?: keyof typeof badgeTones; children: ReactNode }) {
  const t = badgeTones[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${t.box}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} aria-hidden="true" />
      {children}
    </span>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <Card className="px-6 py-16 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Inbox className="h-6 w-6" />
      </span>
      <p className="mt-4 font-display text-lg font-semibold text-ink-900">{title}</p>
      {text && <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </Card>
  );
}

export function Notice({ tone = "green", children }: { tone?: "green" | "red"; children: ReactNode }) {
  const red = tone === "red";
  const Icon = red ? CircleAlert : CheckCircle2;
  return (
    <div
      role={red ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
        red ? "border-red-200 bg-red-50 text-red-700" : "border-brand-200 bg-brand-50 text-brand-800"
      }`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${red ? "text-red-500" : "text-brand-600"}`} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgb(16_24_40/0.1),inset_0_1px_0_rgb(255_255_255/0.15)] transition hover:bg-brand-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-[0_1px_2px_rgb(16_24_40/0.05)] ring-1 ring-inset ring-slate-200 transition hover:bg-slate-50 hover:ring-slate-300 active:scale-[0.98]";

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
