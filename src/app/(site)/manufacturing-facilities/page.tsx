import type { Metadata } from "next";
import { getCapabilities } from "@/lib/capabilities";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/ui/Reveal";
import Gallery from "@/components/ui/Gallery";
import SectionHeading from "@/components/ui/SectionHeading";

export async function generateMetadata(): Promise<Metadata> {
  const { manufacturing } = await getCapabilities();
  return { title: manufacturing.pageTitle, description: manufacturing.summary };
}

export default async function ManufacturingPage() {
  const { manufacturing } = await getCapabilities();
  return (
    <>
      <PageHero
        eyebrow="Infrastructure"
        title={manufacturing.pageTitle}
        text={manufacturing.summary}
        crumbs={[{ label: manufacturing.pageTitle }]}
        image={manufacturing.image}
      />

      <section className="section bg-white">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <span className="eyebrow">{manufacturing.pageTitle}</span>
            <h2 className="heading-lg mt-4 text-ink-900">{manufacturing.pageHeading}</h2>
          </Reveal>
          <div className="space-y-5 lg:col-span-8">
            {manufacturing.paragraphs.map((p, i) => (
              <Reveal key={i} delay={0.08 * i}>
                <p className="prose-muted">{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {manufacturing.gallery.length > 0 && (
      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading
            eyebrow="Gallery"
            title="Inside our facility"
            text="A look at our shop floor, machines and finished components."
            align="center"
          />
          <div className="mt-12">
            <Gallery images={manufacturing.gallery} alt="Manufacturing facility" columns={4} />
          </div>
        </div>
      </section>
      )}
    </>
  );
}
