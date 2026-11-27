import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HOME_MACHINES, getMachinery } from "@/lib/machinery";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal, { Stagger, StaggerItem } from "@/components/ui/Reveal";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";

export default async function Machinery() {
  const { texts, machines: all } = await getMachinery();
  // The tile layout (one large + four small) is built for up to 5 machines.
  const machines = all.slice(0, HOME_MACHINES);
  return (
    <section className="section relative overflow-hidden bg-ink-900 text-white">
      <div className="absolute inset-0 grid-bg opacity-60" />
      <div className="pointer-events-none absolute -bottom-40 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-brand-600/25 blur-[140px]" />
      <div className="container-x relative">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            dark
            eyebrow={texts.homeEyebrow}
            title={texts.homeTitle}
            text={texts.homeText}
          />
          <Reveal delay={0.15}>
            <ButtonLink href="/our-machinery" variant="white">
              Full machinery list <ArrowIcon />
            </ButtonLink>
          </Reveal>
        </div>

        <Stagger
          className="mt-12 grid auto-rows-[minmax(240px,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5"
          stagger={0.08}
        >
          {machines.map((m, i) => (
            <StaggerItem key={`${i}-${m.name}`} className={i === 0 ? "sm:col-span-2 lg:row-span-2" : ""}>
              <Link
                href="/our-machinery"
                className="group relative flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.06] p-2.5 backdrop-blur transition-all duration-500 hover:-translate-y-1.5 hover:border-brand-400/60 hover:bg-white/10 hover:shadow-[0_24px_50px_-20px_rgb(0_152_70/0.6)]"
              >
                <div className="relative flex-1 overflow-hidden rounded-2xl bg-linear-to-b from-white to-slate-200">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_110%,rgb(0_152_70/0.18),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <Image
                    src={m.image}
                    alt={m.name}
                    fill
                    sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
                    className={`object-contain transition-transform duration-700 group-hover:scale-105 ${
                      i === 0 ? "p-6" : "p-4"
                    }`}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-ink-900/85 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-brand-400">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 px-2.5 pt-3 pb-1.5">
                  <p
                    className={`font-display font-semibold ${
                      i === 0 ? "text-lg sm:text-xl" : "text-sm sm:text-base"
                    }`}
                  >
                    {m.name}
                  </p>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-brand-400 transition-all duration-300 group-hover:rotate-45 group-hover:bg-brand-600 group-hover:text-white">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
