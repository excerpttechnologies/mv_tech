import Image from "next/image";
import { Cog } from "lucide-react";
import { getCapabilities } from "@/lib/capabilities";
import Reveal from "@/components/ui/Reveal";
import Gallery from "@/components/ui/Gallery";

/**
 * Full Manufacturing & Facilities detail block for the About page.
 * Shows ALL details inline (paragraphs + gallery) — no Read More button,
 * no link to the separate manufacturing page.
 */
export default async function ManufacturingCapabilities() {
  const { manufacturing } = await getCapabilities();

  return (
    <div className="space-y-12">
      {/* Header: icon + eyebrow/title row */}
      <Reveal>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white shadow-lg shadow-brand-600/25">
            <Cog className="h-5 w-5" />
          </div>
          <span className="inline-flex items-center rounded-full border border-brand-200/60 bg-brand-50 px-2.5 py-0.5 text-xs font-bold tracking-wide text-brand-700 uppercase">
            Infrastructure &amp; Floor
          </span>
        </div>
        <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
          {manufacturing.title}
        </h3>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
          {manufacturing.summary}
        </p>
      </Reveal>

      {/* All detail paragraphs (same content as the manufacturing-facilities page) */}
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <span className="eyebrow">{manufacturing.pageTitle}</span>
          <h4 className="heading-lg mt-4 text-ink-900">{manufacturing.pageHeading}</h4>
        </Reveal>
        <div className="space-y-5 lg:col-span-8">
          {manufacturing.paragraphs.map((p, i) => (
            <Reveal key={i} delay={0.08 * i}>
              <p className="prose-muted">{p}</p>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Main image */}
      {/* {manufacturing.image && (
        <Reveal>
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl sm:aspect-[21/9]">
            <Image
              src={manufacturing.image}
              alt={manufacturing.title}
              fill
              sizes="(min-width: 1024px) 80vw, 100vw"
              className="object-cover"
            />
          </div>
        </Reveal>
      )} */}

      {/* Gallery */}
      {manufacturing.gallery.length > 0 && (
        <Reveal>
          <Gallery images={manufacturing.gallery} alt="Manufacturing facility" columns={4} />
        </Reveal>
      )}
    </div>
  );
}
