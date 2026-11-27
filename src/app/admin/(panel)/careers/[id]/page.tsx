import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { getJobById } from "@/lib/careers";
import { removeJob } from "@/app/admin/actions";
import JobForm from "@/components/admin/JobForm";
import ActionButton from "@/components/admin/ActionButton";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Edit job" };

export default async function EditJobPage({ params }: PageProps<"/admin/careers/[id]">) {
  const { id } = await params;
  const job = await getJobById(id);
  if (!job) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit job"
        text={job.title}
        actions={
          <ActionButton
            action={removeJob.bind(null, id)}
            redirectTo="/admin/careers?deleted=1"
            confirm={{
              title: "Delete this job?",
              message: (
                <>
                  <strong className="text-ink-900">{job.title}</strong> will be removed from the career page.
                  Applications already received are kept.
                </>
              ),
            }}
            className="rounded-full px-4 py-2.5 text-sm font-semibold text-red-600 ring-1 ring-inset ring-red-200 transition hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" /> Delete job
          </ActionButton>
        }
      />
      <JobForm job={job} />
    </div>
  );
}
