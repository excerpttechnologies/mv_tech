import type { Metadata } from "next";
import { CheckCheck, Download, RotateCcw, Trash2 } from "lucide-react";
import { listApplicationsAdmin } from "@/lib/careers";
import { markApplication, removeApplication } from "@/app/admin/actions";
import ActionButton from "@/components/admin/ActionButton";
import { Badge, Card, EmptyState, PageHeader, formatDate } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Applications" };

const kb = (bytes: number) =>
  bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export default async function AdminApplicationsPage() {
  const applications = await listApplicationsAdmin();

  return (
    <div className="space-y-6">
      <PageHeader title="Applications" text="CVs submitted from the career page." />

      {applications.length === 0 ? (
        <EmptyState title="No applications yet" text="When candidates apply from the career page, they appear here." />
      ) : (
        <div className="space-y-4">
          {applications.map((a) => (
            <Card key={a.id} className={`p-5 sm:p-6 ${a.status === "new" ? "border-l-4 border-l-brand-500" : ""}`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-semibold text-ink-900">{a.name}</h2>
                    {a.status === "new" ? <Badge tone="green">New</Badge> : <Badge>Reviewed</Badge>}
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-brand-700">{a.jobTitle}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    <a href={`mailto:${a.email}`} className="hover:text-brand-700">
                      {a.email}
                    </a>
                    {" · "}
                    <a href={`tel:${a.phone.replace(/[^\d+]/g, "")}`} className="hover:text-brand-700">
                      {a.phone}
                    </a>
                  </p>
                </div>
                <span className="shrink-0 text-xs text-slate-400">{formatDate(a.createdAt)}</span>
              </div>

              {a.message && (
                <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                  {a.message}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {a.resume && (
                  <a
                    href={`/api/admin/files/${a.resume.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
                  >
                    <Download className="h-3.5 w-3.5" /> Download CV
                    <span className="font-normal text-white/75">({kb(a.resume.size)})</span>
                  </a>
                )}
                <ActionButton
                  action={markApplication.bind(null, a.id, a.status === "new" ? "reviewed" : "new")}
                  className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300"
                >
                  {a.status === "new" ? <CheckCheck className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
                  {a.status === "new" ? "Mark as reviewed" : "Mark as new"}
                </ActionButton>
                <ActionButton
                  action={removeApplication.bind(null, a.id)}
                  confirm={{
                    title: "Delete this application?",
                    message: (
                      <>
                        The application from <strong className="text-ink-900">{a.name}</strong> and their CV will be
                        permanently deleted. This cannot be undone.
                      </>
                    ),
                  }}
                  className="rounded-full px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </ActionButton>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
