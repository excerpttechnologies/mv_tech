import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { getPageContentAdmin } from "@/lib/page-content";
import { PAGE_SCHEMAS } from "@/lib/page-schema";
import { PageSectionEditor } from "@/components/admin/PageEditors";
import { PageHeader, secondaryButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Industry & Clients" };

export default async function AdminIndustryPage() {
  const content = await getPageContentAdmin("industry");
  const sections = Object.entries(PAGE_SCHEMAS.industry);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Industry & Clients"
        text="The Industry & Clients page. The client logos also appear in the moving logo strip on the home page and the About Us page. Each part saves separately."
        actions={
          <a href="/industry" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            <ExternalLink className="h-4 w-4" /> View Industry & Clients page
          </a>
        }
      />
      <nav aria-label="Sections" className="flex flex-wrap gap-2">
        {sections.map(([key, s]) => (
          <a
            key={key}
            href={`#${key}`}
            className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:text-ink-900 hover:ring-slate-300"
          >
            {s.title}
          </a>
        ))}
      </nav>
      {sections.map(([key, s]) => (
        <PageSectionEditor
          key={key}
          page="industry"
          section={key}
          initial={content[key as keyof typeof content]}
          okText={`${s.title} saved. The website has been updated.`}
        />
      ))}
    </div>
  );
}
