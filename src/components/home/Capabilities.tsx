import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import { getCapabilities } from "@/lib/capabilities";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

/**
 * Design & Development capability item (Home page only).
 * Clean, compact section: centered heading, background image overlay,
 * icon + badge, title, summary, and Read More Details link to /research-development.
 */
export default async function Capabilities() {
  const { section, research } = await getCapabilities();

  return (
    <section className="relative overflow-hidden bg-slate-50 py-8 sm:py-12">
      {/* Background image overlay */}
      {research.image && (
        <div className="absolute inset-0 opacity-[0.06]">
          <Image
            src={research.image}
            alt=""
            fill
            className="object-cover"
          />
        </div>
      )}

      <div className="container-x relative">
        <SectionHeading eyebrow={section.eyebrow} title={section.title} align="center" />

        <div className="mx-auto mt-6 max-w-2xl">
          <Reveal delay={0.1}>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white shadow-lg shadow-brand-600/25">
                  <FlaskConical className="h-5 w-5" />
                </div>
                <span className="inline-flex items-center rounded-full border border-brand-200/60 bg-brand-50 px-2.5 py-0.5 text-xs font-bold tracking-wide text-brand-700 uppercase">
                  Innovation &amp; CAD/CAM
                </span>
              </div>

              <h3 className="font-display text-xl font-bold tracking-tight text-ink-900 sm:text-2xl">
                {research.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                {research.summary}
              </p>

              <div className="mt-4 flex items-center gap-2">
                <Link
                  href="/research-development"
                  className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 transition-colors hover:text-brand-600"
                >
                  Read More Details
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
