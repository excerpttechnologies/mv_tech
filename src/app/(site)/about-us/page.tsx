import type { Metadata } from "next";
import Image from "next/image";
import { CalendarClock, CheckCircle2, Heart } from "lucide-react";
import { getAboutPage } from "@/lib/page-content";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal, { Stagger, StaggerItem } from "@/components/ui/Reveal";
import { ClientsMarquee } from "@/components/home/Clients";
import ManufacturingCapabilities from "@/components/about/ManufacturingCapabilities";

export async function generateMetadata(): Promise<Metadata> {
  const { hero } = await getAboutPage();
  return {
    title: "About Us",
    description:
      hero.text ||
      "M.V.TECHNICS is a specialized valve manufacturing enterprise serving Oil, Gas, Petrochemical, Engineering & Manufacturing industries. Learn about our vision, mission, quality policy and core values.",
  };
}

export default async function AboutPage() {
  const { hero, intro, vision, mission, quality, expansion, values } = await getAboutPage();
  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        text={hero.text}
        crumbs={[{ label: "About Us" }]}
        image={hero.image}
      />

      {/* Intro */}
      <section className="section bg-white">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              {intro.eyebrow && <span className="eyebrow">{intro.eyebrow}</span>}
              <h2 className="heading-lg mt-4 text-ink-900">{intro.heading}</h2>
            </Reveal>
            <div className="mt-6 space-y-4">
              {intro.paragraphs.map((p, i) => (
                <Reveal key={i} delay={0.08 * (i + 1)}>
                  <p className="prose-muted">{p}</p>
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal delay={0.2} className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl lg:aspect-[4/5]">
              <Image
                src={intro.image}
                alt="M.V.TECHNICS facility"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Manufacturing & Facilities: full details inline (per About page requirement) */}
      <section className="bg-slate-50 py-8 sm:py-12">
        <div className="container-x">
          <SectionHeading eyebrow="Capabilities" title="World class facilities and a forward-looking R&D team" align="center" />
          <ManufacturingCapabilities />
        </div>
      </section>

      {/* Vision */}
      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading eyebrow={vision.eyebrow} title={vision.title} align="center" />
          <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {vision.items.map((v, i) => (
              <StaggerItem key={i}>
                <div className="card relative h-full overflow-hidden p-7">
                  <span className="absolute right-5 top-4 font-display text-5xl font-bold text-slate-100">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Image
                    src={v.icon}
                    alt=""
                    width={64}
                    height={56}
                    className="relative h-12 w-auto"
                  />
                  <p className="relative mt-5 text-sm leading-relaxed text-slate-600">{v.text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Mission */}
      <section className="section bg-white">
        <div className="container-x">
          <SectionHeading eyebrow={mission.eyebrow} title={mission.title} align="center" />
          <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {mission.items.map((m, i) => (
              <StaggerItem key={i}>
                <div className="group flex h-full gap-5 rounded-2xl border border-slate-200 p-6 transition-colors hover:border-brand-300 hover:bg-brand-50/40">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 transition-colors group-hover:bg-white">
                    <Image src={m.icon} alt="" width={40} height={40} className="h-8 w-8 object-contain" />
                  </span>
                  <p className="text-sm leading-relaxed text-slate-600">{m.text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Quality policy */}
      <section className="relative overflow-hidden bg-ink-900 py-20 text-white sm:py-24">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand-600/30 blur-[120px]" />
        <div className="container-x relative grid items-center gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-3">
            <Image
              src={quality.image}
              alt="Quality"
              width={276}
              height={298}
              className="mx-auto h-40 w-auto lg:mx-0"
            />
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-9">
            {quality.eyebrow && <span className="eyebrow text-brand-400">{quality.eyebrow}</span>}
            <h2 className="heading-lg mt-4">{quality.heading}</h2>
            <p className="mt-6 text-base leading-relaxed text-slate-300 sm:text-lg">{quality.text}</p>
          </Reveal>
        </div>
      </section>

      {/* Future expansion + Core values */}
      {(expansion.items.length > 0 || values.items.length > 0) && (
      <section className="section bg-white">
        <div className="container-x grid gap-14 lg:grid-cols-2">
          {expansion.items.length > 0 && (
          <div>
            <Reveal>
              {expansion.eyebrow && <span className="eyebrow">{expansion.eyebrow}</span>}
              <h2 className="heading-md mt-4 text-ink-900">{expansion.heading}</h2>
            </Reveal>
            <Stagger as="ul" className="mt-8 space-y-4">
              {expansion.items.map((f, i) => (
                <StaggerItem as="li" key={i} className="flex gap-4">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <CalendarClock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm leading-relaxed text-slate-700">{f.text}</p>
                    {f.when && (
                      <span className="mt-1 inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {f.when}
                      </span>
                    )}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          )}
          {values.items.length > 0 && (
          <div>
            <Reveal>
              {values.eyebrow && <span className="eyebrow">{values.eyebrow}</span>}
              <h2 className="heading-md mt-4 text-ink-900">{values.heading}</h2>
            </Reveal>
            <Stagger className="mt-8 grid gap-4 sm:grid-cols-2">
              {values.items.map((v, i) => (
                <StaggerItem key={i}>
                  <div className="flex h-full items-start gap-3 rounded-2xl bg-slate-50 p-5">
                    {i === 0 ? (
                      <Heart className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                    )}
                    <p className="text-sm font-medium text-ink-900">{v}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          )}
        </div>
      </section>
      )}

      <section className="section border-t border-slate-200 bg-slate-50">
        <div className="container-x">
          <ClientsMarquee />
        </div>
      </section>
    </>
  );
}
