import Image from "next/image";
import { Flame, Layers, ShieldCheck } from "lucide-react";
import type { AboutContent } from "@/lib/home";
import Reveal from "@/components/ui/Reveal";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";

export default function Welcome({ about: welcome }: { about: AboutContent }) {
  return (
    <section id="welcome" className="section relative overflow-hidden bg-white pt-16 sm:pt-20">
      <div className="absolute inset-0 grid-bg-light [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_60%)]" />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2">
        {/* Visual */}
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image
              src={welcome.image}
              alt="M.V.TECHNICS facility"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-ink-950/70 to-transparent" />
            <div className="absolute inset-x-6 bottom-6 flex items-center gap-4 rounded-2xl bg-white/95 p-4 backdrop-blur">
              <Image
                src="/images/20th-anniversery.png"
                alt="20th Anniversary"
                width={64}
                height={64}
                className="h-16 w-16"
              />
              <div>
                <p className="font-display text-lg font-semibold text-ink-900">{welcome.badgeTitle}</p>
                <p className="text-sm text-slate-600">{welcome.badgeText}</p>
              </div>
            </div>
          </div>
          <div className="absolute -top-6 -right-4 hidden rounded-2xl bg-brand-600 px-5 py-4 text-white shadow-glow sm:block animate-float">
            <ShieldCheck className="h-6 w-6" />
            <p className="mt-2 font-display text-sm font-semibold">ISO 9001 : 2015</p>
            <p className="text-xs text-brand-100">Certified Quality</p>
          </div>
        </Reveal>

        {/* Copy */}
        <div>
          <Reveal>
            <span className="eyebrow">About the company</span>
            <h2 className="heading-lg mt-4 text-ink-900">{welcome.heading}</h2>
          </Reveal>
          <div className="mt-6 space-y-4">
            {welcome.paragraphs.map((p, i) => (
              <Reveal key={i} delay={0.08 * (i + 1)}>
                <p className="prose-muted">{p}</p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.3} className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center gap-2 text-brand-700">
                <Layers className="h-5 w-5" />
                <p className="font-display font-semibold">Materials</p>
              </div>
              <ul className="mt-3 flex flex-wrap gap-2">
                {welcome.materials.map((m, i) => (
                  <li
                    key={i}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {m}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center gap-2 text-brand-700">
                <Flame className="h-5 w-5" />
                <p className="font-display font-semibold">In-house Heat Treatment</p>
              </div>
              <ul className="mt-3 flex flex-wrap gap-2">
                {welcome.heatTreatment.map((m, i) => (
                  <li
                    key={i}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.4} className="mt-8">
            <ButtonLink href="/about-us" variant="secondary">
              Read more about us <ArrowIcon />
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
