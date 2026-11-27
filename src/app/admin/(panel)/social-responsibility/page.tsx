import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { getPageContentAdmin } from "@/lib/page-content";
import { PAGE_SCHEMAS } from "@/lib/page-schema";
import { PageSectionEditor } from "@/components/admin/PageEditors";
import { PageHeader, secondaryButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Social Responsibility" };

export default async function AdminCsrPage() {
  const content = await getPageContentAdmin("csr");
  const sections = Object.entries(PAGE_SCHEMAS.csr);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Social Responsibility"
        text="The “Social Responsibility” section on the home page and the Women Empowerment and Social Responsibility pages it links to. Each part saves separately."
        actions={
          <a href="/#csr" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            <ExternalLink className="h-4 w-4" /> View on home page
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
          page="csr"
          section={key}
          initial={content[key as keyof typeof content]}
          okText={`${s.title} saved. The website has been updated.`}
        />
      ))}
    </div>
  );
}
