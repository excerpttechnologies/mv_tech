import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { getHomeContentAdmin } from "@/lib/home";
import { listProductsAdmin } from "@/lib/products";
import { listCategoriesAdmin } from "@/lib/categories";
import { AboutEditor, HeroEditor, StatsEditor } from "@/components/admin/HomeEditors";
import { PageSectionEditor } from "@/components/admin/PageEditors";
import { getPageContentAdmin } from "@/lib/page-content";
import { PageHeader, secondaryButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Home page" };

export default async function AdminHomePage() {
  const [home, extras, products, categories] = await Promise.all([
    getHomeContentAdmin(),
    getPageContentAdmin("home"),
    listProductsAdmin(),
    listCategoriesAdmin(),
  ]);
  // Same live counts the public home page uses (visible products only).
  const visible = products.filter((p) => p.visible);
  const counts = {
    products: visible.length,
    categories: categories.filter((c) => visible.some((p) => p.category === c.slug)).length,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Home page"
        text="Edit the hero slider, the About section, the numbers bar and the certifications. Each section saves separately. Capabilities, Machinery and Social responsibility have their own pages in the menu."
        actions={
          <a href="/" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            <ExternalLink className="h-4 w-4" /> View home page
          </a>
        }
      />
      <nav aria-label="Sections" className="flex flex-wrap gap-2">
        {[
          ["#hero", "Hero slider"],
          ["#about", "About the company"],
          ["#stats", "Numbers bar"],
          ["#certs", "Certifications"],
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
      <HeroEditor initial={home.hero} />
      <AboutEditor initial={home.about} />
      <StatsEditor initial={home.stats} counts={counts} />
      <PageSectionEditor page="home" section="certs" initial={extras.certs} okText="Certifications saved. The home page has been updated." />
    </div>
  );
}
