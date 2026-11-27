import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { getCapabilitiesAdmin } from "@/lib/capabilities";
import { CapabilitiesHeadingEditor, CapabilityPageEditor } from "@/components/admin/CapabilitiesEditors";
import { PageHeader, secondaryButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Capabilities" };

export default async function AdminCapabilitiesPage() {
  const content = await getCapabilitiesAdmin();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Capabilities"
        text="The “Capabilities” section on the home page and the two pages its cards open. Each part saves separately."
        actions={
          <a href="/#capabilities" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            <ExternalLink className="h-4 w-4" /> View on home page
          </a>
        }
      />
      <nav aria-label="Sections" className="flex flex-wrap gap-2">
        {[
          ["#heading", "Section heading"],
          ["#manufacturing", "Manufacturing & Facilities"],
          ["#research", "Design & Development"],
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
      <CapabilitiesHeadingEditor initial={content.section} />
      <CapabilityPageEditor
        pageKey="manufacturing"
        label="Manufacturing & Facilities"
        path="/manufacturing-facilities"
        initial={content.manufacturing}
      />
      <CapabilityPageEditor
        pageKey="research"
        label="Design & Development"
        path="/research-development"
        initial={content.research}
      />
    </div>
  );
}
