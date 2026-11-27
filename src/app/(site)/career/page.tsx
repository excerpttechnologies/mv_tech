import type { Metadata } from "next";
import Image from "next/image";
import { CheckCircle2, Mail } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import Reveal, { Stagger, StaggerItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import CareerOpenings from "@/components/careers/CareerOpenings";
import { getOpenJobs } from "@/lib/careers";
import { getContactInfo, getPublicSectionSettings } from "@/lib/settings";
import { getCareerPage } from "@/lib/page-content";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const { hero } = await getCareerPage();
  return {
    title: "Career",
    description:
      hero.text ||
      "Join M.V.TECHNICS. We are always looking to expand our talented team with people ready for challenges and an innovative approach.",
  };
}

export default async function CareerPage() {
  const settings = await getPublicSectionSettings();
  if (!settings.careerEnabled) notFound();

  const [jobs, contact, { hero, life, apply, openings }] = await Promise.all([
    getOpenJobs(),
    getContactInfo(),
    getCareerPage(),
  ]);
  const email = contact.careerEmail;
  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        text={hero.text}
        crumbs={[{ label: "Career" }]}
        image={hero.image}
      />

      <section className="section bg-white pb-12 sm:pb-14 lg:pb-16">
        <div className="container-x grid items-start gap-12 lg:grid-cols-2">
          <div>
            <Reveal>
              {life.eyebrow && <span className="eyebrow">{life.eyebrow}</span>}
              <h2 className="heading-lg mt-4 text-ink-900">{life.heading}</h2>
            </Reveal>
            <div className="mt-6 space-y-4">
              {life.paragraphs.map((p, i) => (
                <Reveal key={i} delay={0.08 * (i + 1)}>
                  <p className="prose-muted">{p}</p>
                </Reveal>
              ))}
            </div>
            {life.perks.length > 0 && (
            <Stagger as="ul" className="mt-8 grid gap-3 sm:grid-cols-2">
              {life.perks.map((perk, i) => (
                <StaggerItem as="li" key={i} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                  <span className="text-sm font-medium text-ink-900">{perk}</span>
                </StaggerItem>
              ))}
            </Stagger>
            )}
          </div>

          <Reveal delay={0.2}>
            <div className="relative overflow-hidden rounded-3xl bg-ink-900 p-8 text-white sm:p-10">
              <div className="absolute inset-0 grid-bg opacity-60" />
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-600/40 blur-3xl" />
              <div className="relative">
                <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-2xl">
                  <Image
                    src={apply.image}
                    alt="Team at work"
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                {apply.eyebrow && <span className="eyebrow text-brand-400">{apply.eyebrow}</span>}
                <h3 className="heading-md mt-3">{apply.heading}</h3>
                {apply.text && <p className="mt-3 text-slate-300">{apply.text}</p>}
                <a
                  href={`mailto:${email}?subject=Job%20Application`}
                  className="group mt-6 inline-flex items-center gap-3 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-700"
                >
                  <Mail className="h-4 w-4" />
                  {email}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="openings" className="section scroll-mt-24 border-t border-slate-200 bg-slate-50 pt-12 sm:pt-14 lg:pt-16">
        <div className="container-x">
          <SectionHeading
            eyebrow={openings.eyebrow}
            title={openings.title}
            text={openings.text}
            align="center"
          />
          <CareerOpenings jobs={jobs} email={email} />
        </div>
      </section>
    </>
  );
}
