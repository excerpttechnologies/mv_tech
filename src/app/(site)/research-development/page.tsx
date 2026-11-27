
import type { Metadata } from "next";
import { getCapabilities } from "@/lib/capabilities";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/ui/Reveal";
import Gallery from "@/components/ui/Gallery";

export async function generateMetadata(): Promise<Metadata> {
  const { research } = await getCapabilities();

  return {
    title: research.pageTitle,
    description: research.summary,
  };
}

export default async function ResearchPage() {
  const { research } = await getCapabilities();

  return (
    <>
      <PageHero
        eyebrow="Innovation engine"
        title={research.pageTitle}
        text={research.summary}
        crumbs={[{ label: research.pageTitle }]}
        image={research.image}
      />

      <section className="section bg-white">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <span className="eyebrow">Since 2002</span>
              <h2 className="heading-lg mt-4 text-ink-900">
                {research.pageHeading}
              </h2>
            </Reveal>

            {research.tools.length > 0 && (
              <Reveal delay={0.1} className="mt-8">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Tools we work with
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {research.tools.map((t, i) => (
                    <li
                      key={i}
                      className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>

          <div className="space-y-5 lg:col-span-8">
            {research.paragraphs.map((p, i) => (
              <Reveal key={i} delay={0.06 * i}>
                <p className="prose-muted">{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {research.gallery.length > 0 && (
        <section className="section bg-slate-50">
          <div className="container-x">
            <Gallery
              images={research.gallery}
              alt="Research and development"
              columns={3}
            />
          </div>
        </section>
      )}
    </>
  );
}
