"use client";

import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import type { DailyPoint } from "@/lib/analytics";
import type { WeeklyEnquiries } from "@/lib/enquiries";
import { cardSurface } from "./ui";

/*
 * Chart tokens. Series colours are the validated categorical slots 1–2
 * (all checks pass on the white card surface); text never uses series colours.
 */
const C = {
  s1: "#2a78d6", // blue: visitors / contact messages / page views
  s2: "#eb6834", // orange: page views / quote requests
  surface: "#ffffff",
  ink: "#0b1220",
  inkSecondary: "#52514e",
  muted: "#898781",
  grid: "#e1e0d9",
  axis: "#c3c2b7",
};

const tick = { fill: C.muted, fontSize: 12 };
const nf = new Intl.NumberFormat("en-IN");

const dayLabel = (day: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );

/* ---------------- Shared chrome ---------------- */

function ChartCard({
  title,
  subtitle,
  legend,
  table,
  children,
}: {
  title: string;
  subtitle?: string;
  legend?: { color: string; label: string; value?: number }[];
  table: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`${cardSurface} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display font-semibold text-ink-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {legend && (
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1" aria-label="Legend">
            {legend.map((l) => (
              <li key={l.label} className="flex items-center gap-2 text-xs text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} aria-hidden="true" />
                {l.label}
                {l.value !== undefined && <span className="font-semibold text-ink-900">{nf.format(l.value)}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-4">{children}</div>
      <details className="group mt-3">
        <summary className="cursor-pointer select-none text-xs font-medium text-slate-500 hover:text-slate-700">
          View as table
        </summary>
        <div className="mt-2 max-h-64 overflow-auto rounded-xl border border-slate-100">{table}</div>
      </details>
    </section>
  );
}

function DataTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="w-full text-left text-xs">
      <thead className="sticky top-0 bg-slate-50 text-slate-500">
        <tr>
          {head.map((h, i) => (
            <th key={h} className={`px-3 py-2 font-medium ${i > 0 ? "text-right" : ""}`}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100 text-slate-700">
        {rows.map((r) => (
          <tr key={String(r[0])}>
            {r.map((c, i) => (
              <td key={i} className={`px-3 py-1.5 ${i > 0 ? "text-right tabular-nums" : ""}`}>
                {typeof c === "number" ? nf.format(c) : c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Tooltip: title + one row per series, swatch beside ink-coloured text. */
function TooltipBox({ active, payload, label, format }: TooltipContentProps<number, string> & {
  format?: (label: string) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-semibold text-ink-900">{format ? format(String(label)) : String(label)}</p>
      {payload.map((p) => (
        <p key={String(p.dataKey)} className="flex items-center gap-2 text-slate-600">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} aria-hidden="true" />
          {p.name}
          <span className="ml-auto pl-3 font-semibold text-ink-900">{nf.format(Number(p.value))}</span>
        </p>
      ))}
    </div>
  );
}

/* ---------------- Visitors over time ---------------- */

export function VisitorsChart({ data }: { data: DailyPoint[] }) {
  const totalViews = data.reduce((s, d) => s + d.views, 0);
  const empty = totalViews === 0;
  return (
    <ChartCard
      title="Visitors & page views"
      subtitle={`Per day, last ${data.length} days (India time)`}
      legend={[
        { color: C.s1, label: "Unique visitors" },
        { color: C.s2, label: "Page views" },
      ]}
      table={
        <DataTable
          head={["Day", "Unique visitors", "Page views"]}
          rows={[...data].reverse().map((d) => [dayLabel(d.day), d.visitors, d.views])}
        />
      }
    >
      <div className="relative h-64">
        {empty && (
          <p className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-sm text-slate-400">
            No visits recorded yet. Visits to the public website will appear here.
          </p>
        )}
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
            <CartesianGrid stroke={C.grid} vertical={false} />
            <XAxis
              dataKey="day"
              tickFormatter={dayLabel}
              tick={tick}
              tickLine={false}
              axisLine={{ stroke: C.axis }}
              minTickGap={24}
            />
            <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} width={44} />
            {!empty && (
              <Tooltip
                cursor={{ stroke: C.axis, strokeWidth: 1 }}
                content={(p) => <TooltipBox {...(p as TooltipContentProps<number, string>)} format={dayLabel} />}
              />
            )}
            <Line
              type="monotone"
              dataKey="views"
              name="Page views"
              stroke={C.s2}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: C.surface, strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="visitors"
              name="Unique visitors"
              stroke={C.s1}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: C.surface, strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

/* ---------------- Enquiries per week ---------------- */

export function EnquiriesChart({ data }: { data: WeeklyEnquiries[] }) {
  const contact = data.reduce((s, d) => s + d.contact, 0);
  const quote = data.reduce((s, d) => s + d.quote, 0);
  return (
    <ChartCard
      title="Enquiries per week"
      subtitle={`Last ${data.length} weeks · week starting`}
      legend={[
        { color: C.s1, label: "Contact form", value: contact },
        { color: C.s2, label: "Quote requests", value: quote },
      ]}
      table={
        <DataTable
          head={["Week starting", "Contact", "Quote", "Total"]}
          rows={[...data].reverse().map((d) => [d.label, d.contact, d.quote, d.contact + d.quote])}
        />
      }
    >
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }} barCategoryGap="30%">
            <CartesianGrid stroke={C.grid} vertical={false} />
            <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={{ stroke: C.axis }} />
            <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} width={44} />
            <Tooltip
              cursor={{ fill: "rgba(11,18,32,0.04)" }}
              content={(p) => <TooltipBox {...(p as TooltipContentProps<number, string>)} />}
            />
            {/* 2px surface stroke = the gap between stacked segments; only the top end is rounded. */}
            <Bar
              dataKey="contact"
              name="Contact form"
              stackId="e"
              fill={C.s1}
              stroke={C.surface}
              strokeWidth={2}
              maxBarSize={36}
              isAnimationActive={false}
            />
            <Bar
              dataKey="quote"
              name="Quote requests"
              stackId="e"
              fill={C.s2}
              stroke={C.surface}
              strokeWidth={2}
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

/* ---------------- Top pages ---------------- */

/**
 * Website sections, in menu order. The main menu pages are always listed (even
 * with 0 views); the other pages appear once they have views. Product detail
 * pages count towards "Our Products". Unknown paths (e.g. 404s) are ignored.
 */
const SECTIONS: { name: string; match: (path: string) => boolean; always?: boolean }[] = [
  { name: "Home", match: (p) => p === "/", always: true },
  { name: "About Us", match: (p) => p === "/about-us", always: true },
  { name: "Our Products", match: (p) => p === "/products" || p.startsWith("/products/"), always: true },
  { name: "Our Machinery", match: (p) => p === "/our-machinery", always: true },
  { name: "Industry & Clients", match: (p) => p === "/industry" || p === "/clients", always: true },
  { name: "Career", match: (p) => p === "/career", always: true },
  { name: "Contact", match: (p) => p === "/contact-us", always: true },
  { name: "Manufacturing", match: (p) => p === "/manufacturing-facilities" },
  { name: "Design & Development", match: (p) => p === "/research-development" },
  { name: "Innovation", match: (p) => p === "/innovation" },
  { name: "Social Responsibility", match: (p) => p === "/social-responsibility" },
  { name: "Women Empowerment", match: (p) => p === "/women-empowerment" },
];

function bySection(data: { path: string; views: number }[]) {
  const totals = SECTIONS.map(() => 0);
  for (const d of data) {
    const i = SECTIONS.findIndex((s) => s.match(d.path.replace(/\/+$/, "") || "/"));
    if (i !== -1) totals[i] += d.views;
  }
  return SECTIONS.map((s, i) => ({ name: s.name, views: totals[i], always: s.always })).filter((r) => r.always || r.views > 0);
}

export function TopPagesChart({ data, days }: { data: { path: string; views: number }[]; days: number }) {
  const rows = bySection(data);
  return (
    <ChartCard
      title="Page views by page"
      subtitle={`Page views, last ${days} days`}
      table={<DataTable head={["Page", "Views"]} rows={rows.map((r) => [r.name, r.views])} />}
    >
      <div style={{ height: rows.length * 40 + 16 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 48, bottom: 0, left: 0 }}>
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ ...tick, fill: C.inkSecondary }}
              tickLine={false}
              axisLine={false}
              width={150}
            />
            <Tooltip
              cursor={{ fill: "rgba(11,18,32,0.04)" }}
              content={(p) => <TooltipBox {...(p as TooltipContentProps<number, string>)} />}
            />
            <Bar dataKey="views" name="Page views" fill={C.s1} radius={[0, 4, 4, 0]} barSize={16} minPointSize={2} isAnimationActive={false}>
              <LabelList
                dataKey="views"
                // Drawn by hand so pages with 0 views still show "0".
                content={({ x, y, width, height, value }) => (
                  <text
                    x={Number(x) + Number(width) + 6}
                    y={Number(y) + Number(height) / 2}
                    dominantBaseline="central"
                    fill={C.inkSecondary}
                    fontSize={12}
                  >
                    {nf.format(Number(value))}
                  </text>
                )}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
