import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { HOME_MACHINES, getMachineryAdmin } from "@/lib/machinery";
import { MachineGroupsEditor, MachineryTextsEditor, MachinesEditor } from "@/components/admin/MachineryEditors";
import { PageHeader, secondaryButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Machinery" };

export default async function AdminMachineryPage() {
  const content = await getMachineryAdmin();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Our Machinery"
        text="The “Our Machinery” section on the home page and the Machinery page. Each part saves separately."
        actions={
          <a href="/our-machinery" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            <ExternalLink className="h-4 w-4" /> View Machinery page
          </a>
        }
      />
      <nav aria-label="Sections" className="flex flex-wrap gap-2">
        {[
          ["#texts", "Texts & banner"],
          ["#machines", "Machines"],
          ["#groups", "Equipment list"],
        ].map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:text-ink-900 hover:ring-slate-300"
          >
            {label}
          </a>
        ))}
      </nav>
      <MachineryTextsEditor initial={content.texts} />
      <MachinesEditor initial={content.machines} homeCount={HOME_MACHINES} />
      <MachineGroupsEditor initial={content.groups} />
    </div>
  );
}
