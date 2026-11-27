import type { Metadata } from "next";
import Link from "next/link";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { listJobsAdmin } from "@/lib/careers";
import { removeJob, toggleJobActive } from "@/app/admin/actions";
import ActionButton from "@/components/admin/ActionButton";
import { Badge, Card, EmptyState, Notice, PageHeader, formatDate, primaryButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Careers" };

export default async function AdminCareersPage({ searchParams }: PageProps<"/admin/careers">) {
  const { saved, deleted } = await searchParams;
  const jobs = await listJobsAdmin();
  const open = jobs.filter((j) => j.active).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Careers"
        text={`${open} open position${open === 1 ? "" : "s"} shown on the career page.`}
        actions={
          <Link href="/admin/careers/new" className={primaryButton}>
            <Plus className="h-4 w-4" /> Add job
          </Link>
        }
      />
      {saved && <Notice>Job saved. The career page has been updated.</Notice>}
      {deleted && <Notice>Job deleted. It has been removed from the career page.</Notice>}

      {jobs.length === 0 ? (
        <EmptyState
          title="No jobs posted"
          text="Post an opening and candidates can apply with their CV from the career page."
          action={
            <Link href="/admin/careers/new" className={primaryButton}>
              <Plus className="h-4 w-4" /> Add job
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-slate-100">
            {jobs.map((job) => (
              <li key={job.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/careers/${job.id}`} className="font-medium text-ink-900 hover:text-brand-700">
                      {job.title}
                    </Link>
                    {job.active ? <Badge tone="green">Open</Badge> : <Badge>Closed</Badge>}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {[job.department, job.location, job.type, job.experience].filter(Boolean).join(" · ")}
                    {" · Posted "}
                    {formatDate(job.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <ActionButton
                    action={toggleJobActive.bind(null, job.id, !job.active)}
                    title={job.active ? "Close position (hide from website)" : "Reopen position"}
                    className="rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                  >
                    {job.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    {job.active ? "Close" : "Reopen"}
                  </ActionButton>
                  <Link
                    href={`/admin/careers/${job.id}`}
                    title="Edit"
                    aria-label="Edit"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-700"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <ActionButton
                    action={removeJob.bind(null, job.id)}
                    confirm={{
                      title: "Delete this job?",
                      message: (
                        <>
                          <strong className="text-ink-900">{job.title}</strong> will be removed from the career page.
                          Applications already received are kept.
                        </>
                      ),
                    }}
                    title="Delete"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
