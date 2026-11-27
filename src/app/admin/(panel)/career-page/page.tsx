import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { getPageContentAdmin } from "@/lib/page-content";
import { PAGE_SCHEMAS } from "@/lib/page-schema";
import { PageSectionEditor } from "@/components/admin/PageEditors";
import { PageHeader, secondaryButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Career page" };

export default async function AdminCareerContentPage() {
  const content = await getPageContentAdmin("career");
  const sections = Object.entries(PAGE_SCHEMAS.career);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Career page"
        text="The texts and images on the Career page. Job openings are managed under Careers; the CV e-mail under Contact details."
        actions={
          <a href="/career" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            <ExternalLink className="h-4 w-4" /> View Career page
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
          page="career"
          section={key}
          initial={content[key as keyof typeof content]}
          okText={`${s.title} saved. The Career page has been updated.`}
        />
      ))}
    </div>
  );
}
