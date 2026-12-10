import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Briefcase,
  ChevronRight,
  Eye,
  FileText,
  Inbox,
  Package,
  Plus,
  UserRoundCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { countProducts } from "@/lib/products";
import { careerCounts } from "@/lib/careers";
import { enquiriesByWeek, enquiryCounts, listEnquiries } from "@/lib/enquiries";
import { getVisitStats } from "@/lib/analytics";
import { EnquiriesChart, TopPagesChart, VisitorsChart } from "@/components/admin/DashboardCharts";
import { Badge, Panel, cardSurface, formatDate } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Dashboard" };

const TZ = "Asia/Kolkata";
const nf = new Intl.NumberFormat("en-IN");

function greeting(now: Date) {
  const hour = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: TZ }).format(now));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

/** Tiny trend line for a stat tile: one series, no axes (the tile's number carries the value). */
function Sparkline({ values }: { values: number[] }) {
  const w = 120;
  const h = 32;
  const max = Math.max(...values, 1);
  const step = w / Math.max(values.length - 1, 1);
  const pts = values.map((v, i) => [i * step, h - 3 - (v / max) * (h - 6)] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-8 w-28" aria-hidden="true" preserveAspectRatio="none">
      <path d={`${d} L${w},${h} L0,${h} Z`} fill="#2a78d6" opacity="0.08" />
      <path
        d={d}
        fill="none"
        stroke="#2a78d6"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={lx} cy={ly} r="3" fill="#2a78d6" stroke="#fff" strokeWidth="1.5" />
    </svg>
  );
}

function StatTile({
  label,
  value,
  note,
  icon: Icon,
  trend,
}: {
  label: string;
  value: number;
  note: string;
  icon: LucideIcon;
  trend?: number[];
}) {
  return (
    <div className={`${cardSurface} p-5`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="font-display text-3xl font-semibold tracking-tight text-ink-900">{nf.format(value)}</p>
        {trend && <Sparkline values={trend} />}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">{note}</p>
    </div>
  );
}

function SectionTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
      {children}
    </h2>
  );
}

export default async function AdminDashboard() {
  const [products, careers, enquiries, recent, visits, weekly] = await Promise.all([
    countProducts(),
    careerCounts(),
    enquiryCounts(),
    listEnquiries("all"),
    getVisitStats(30),
    enquiriesByWeek(8),
  ]);

  const now = new Date();
  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: TZ,
  }).format(now);

  const inboxParts = [
    enquiries.unread > 0 && `${enquiries.unread} unread enquir${enquiries.unread === 1 ? "y" : "ies"}`,
    careers.newApplications > 0 &&
      `${careers.newApplications} new application${careers.newApplications === 1 ? "" : "s"}`,
  ].filter(Boolean);
  const summary = inboxParts.length
    ? `You have ${inboxParts.join(" and ")} waiting.`
    : "You're all caught up. No new messages right now.";

  const content = [
    { label: "Products", value: products, href: "/admin/products", icon: Package, tone: "bg-brand-50 text-brand-700" },
    { label: "Open positions", value: careers.openJobs, href: "/admin/careers", icon: Briefcase, tone: "bg-violet-50 text-violet-700" },
    { label: "New applications", value: careers.newApplications, href: "/admin/applications", icon: FileText, tone: "bg-sky-50 text-sky-700" },
    { label: "Unread enquiries", value: enquiries.unread, href: "/admin/enquiries?filter=unread", icon: Inbox, tone: "bg-amber-50 text-amber-700" },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-3xl bg-ink-950 px-6 py-7 text-white sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" />
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-600/35 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-accent-400/10 blur-[90px]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-400">{today}</p>
            <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{greeting(now)}</h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300">{summary}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {inboxParts.length > 0 && (
              <Link
                href={enquiries.unread ? "/admin/enquiries?filter=unread" : "/admin/applications"}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-slate-100 active:scale-[0.98]"
              >
                <Inbox className="h-4 w-4" /> Open inbox
              </Link>
            )}
            <Link
              href="/admin/careers/new"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-inset ring-white/15 transition hover:bg-white/15 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" /> Post a job
            </Link>
            <Link
              href="/admin/products/new"
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgb(10_92_224/0.8)] transition hover:bg-brand-500 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" /> Add product
            </Link>
          </div>
        </div>
      </section>

      {/* Visitors */}
      <section aria-labelledby="visitors-heading" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <SectionTitle id="visitors-heading">Website visitors</SectionTitle>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile
            label="Visitors today"
            value={visits.today.visitors}
            note={`Unique · ${nf.format(visits.today.views)} page views today`}
            icon={UserRoundCheck}
          />
          <StatTile
            label="Visitors, 30 days"
            value={visits.period.visitors}
            note="Unique, each browser counted once"
            icon={Users}
            trend={visits.daily.map((d) => d.visitors)}
          />
          <StatTile
            label="Page views, 30 days"
            value={visits.period.views}
            note={
              visits.period.trackedDays === 0
                ? "No page views recorded yet"
                : visits.period.trackedDays < visits.period.days
                  ? `${nf.format(Math.round(visits.period.views / visits.period.trackedDays))} per day · tracking for ${visits.period.trackedDays} day${visits.period.trackedDays === 1 ? "" : "s"}`
                  : `${nf.format(Math.round(visits.period.views / visits.period.days))} per day on average`
            }
            icon={Eye}
            trend={visits.daily.map((d) => d.views)}
          />
          <StatTile
            label="All-time visitors"
            value={visits.allTimeVisitors}
            note="Unique, since tracking started"
            icon={Users}
          />
        </div>
        <VisitorsChart data={visits.daily} />
        <div className="grid gap-4 xl:grid-cols-2">
          <EnquiriesChart data={weekly} />
          <TopPagesChart data={visits.topPages} days={visits.period.days} />
        </div>
      </section>

      {/* Content & inbox */}
      <section aria-labelledby="content-heading" className="space-y-4">
        <SectionTitle id="content-heading">Content &amp; messages</SectionTitle>
        <div className="grid gap-4 lg:grid-cols-3">
          <Panel
            title="Latest enquiries"
            className="lg:col-span-2"
            action={
              <Link
                href="/admin/enquiries"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            {recent.length === 0 ? (
              <p className="px-5 py-12 text-center text-sm text-slate-500">
                No enquiries yet. Messages from the contact form and quote requests will appear here.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recent.slice(0, 6).map((e) => (
                  <li key={e.id}>
                    <Link
                      href={`/admin/enquiries#${e.id}`}
                      className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50/80"
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          e.read ? "bg-slate-100 text-slate-500" : "bg-brand-50 text-brand-700"
                        }`}
                        aria-hidden="true"
                      >
                        {e.name.trim().charAt(0).toUpperCase() || "?"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2">
                          <span
                            className={`truncate text-sm ${e.read ? "text-slate-700" : "font-semibold text-ink-900"}`}
                          >
                            {e.name}
                          </span>
                          {!e.read && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" aria-label="Unread" />}
                        </p>
                        <p className="truncate text-xs text-slate-500">{e.subject}</p>
                      </div>
                      <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                        <Badge tone={e.type === "quote" ? "amber" : "blue"}>
                          {e.type === "quote" ? "Quote" : "Contact"}
                        </Badge>
                        <span className="text-[11px] whitespace-nowrap text-slate-400">{formatDate(e.createdAt)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="At a glance">
            <ul className="divide-y divide-slate-100">
              {content.map(({ label, value, href, icon: Icon, tone }) => (
                <li key={label}>
                  <Link href={href} className="group flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50/80">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="flex-1 text-sm text-slate-600">{label}</span>
                    <span className="font-display text-lg font-semibold text-ink-900">{nf.format(value)}</span>
                    <ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </section>
    </div>
  );
}
