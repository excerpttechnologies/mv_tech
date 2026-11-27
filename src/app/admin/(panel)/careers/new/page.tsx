import type { Metadata } from "next";
import JobForm from "@/components/admin/JobForm";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Add job" };

export default function NewJobPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Add job" text="Open positions are listed on the career page with an Apply button." />
      <JobForm />
    </div>
  );
}
