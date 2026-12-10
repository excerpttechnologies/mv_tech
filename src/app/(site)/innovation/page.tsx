import type { Metadata } from "next";
import { innovation } from "@/data/content";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/ui/Reveal";
import Gallery from "@/components/ui/Gallery";
import SectionHeading from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Innovation",
  description:
    "Our strong tradition of innovation helps us continually deliver value to customers, powered by SolidCAM, iMachining and a collaborative development programme.",
};

export default function InnovationPage() {
  return (
    <>
      <PageHero
        eyebrow="Innovation"
        title="Innovation"
        text="Our strong tradition of innovation helps us to continually deliver value to our customers."
        crumbs={[{ label: "Innovation" }]}
        image="/images/innovation/1.jpg"
      />

      <section className="section bg-white">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <span className="eyebrow">Our approach</span>
            <h2 className="heading-lg mt-4 text-ink-900">Technology has changed the game</h2>
          </Reveal>
          <div className="space-y-5 lg:col-span-8">
            {innovation.paragraphs.map((p, i) => (
              <Reveal key={i} delay={0.05 * i}>
                <p className={i === 4 ? "rounded-2xl border-l-4 border-brand-600 bg-brand-50/60 p-6 text-base leading-relaxed text-ink-900" : "prose-muted"}>
                  {p}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading eyebrow="Gallery" title="Innovation in practice" align="center" />
          <div className="mt-12">
            <Gallery images={innovation.gallery} alt="Innovation" columns={4} />
          </div>
        </div>
      </section>
    </>
  );
}
