import type { Metadata } from "next";
import Image from "next/image";
import { getIndustryPage } from "@/lib/page-content";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import { Stagger, StaggerItem } from "@/components/ui/Reveal";
import { getPublicSectionSettings } from "@/lib/settings";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const { hero, sectors } = await getIndustryPage();
  const names = sectors.items.map((i) => i.text).join(", ");
  return {
    title: "Industry & Clients",
    description: [hero.text, names && `Serving ${names}, trusted by leading organisations.`].filter(Boolean).join(" "),
  };
}

export default async function IndustryPage() {
  const settings = await getPublicSectionSettings();
  if (!settings.industryEnabled) notFound();
  const { hero, sectors, clients } = await getIndustryPage();
  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        text={hero.text}
        crumbs={[{ label: "Industry & Clients" }]}
        image={hero.image}
      />
      <section className="section bg-white">
        <div className="container-x">
          <SectionHeading eyebrow={sectors.eyebrow} title={sectors.title} align="center" />
          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sectors.items.map((ind, i) => (
              <StaggerItem key={i}>
                <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl bg-ink-900">
                  <Image
                    src={ind.icon}
                    alt={ind.text}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-ink-950/90 via-ink-950/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-400">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-1 font-display text-2xl font-semibold uppercase tracking-wide text-white">
                      {ind.text}
                    </h3>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section id="clients" className="section scroll-mt-24 bg-white">
        <div className="container-x">
          <SectionHeading eyebrow={clients.eyebrow} title={clients.title} align="center" />
          <Stagger className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {clients.items.map((c, i) => (
              <StaggerItem key={i}>
                <div className="card flex aspect-[3/2] items-center justify-center p-6 transition hover:shadow-glow">
                  <Image
                    src={c.icon}
                    alt={c.text}
                    width={229}
                    height={79}
                    className="h-auto w-full max-w-[180px] object-contain"
                  />
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}
