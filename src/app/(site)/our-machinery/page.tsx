import type { Metadata } from "next";
import Image from "next/image";
import { Wrench } from "lucide-react";
import { getMachinery } from "@/lib/machinery";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import { Stagger, StaggerItem } from "@/components/ui/Reveal";

export async function generateMetadata(): Promise<Metadata> {
  const { texts } = await getMachinery();
  return { title: texts.pageTitle, description: texts.pageText };
}

export default async function MachineryPage() {
  const { texts, machines, groups: machineryDetails } = await getMachinery();
  return (
    <>
      <PageHero
        eyebrow="Infrastructure"
        title={texts.pageTitle}
        text={texts.pageText}
        crumbs={[{ label: texts.pageTitle }]}
        image={texts.pageImage}
      />

      <section className="section bg-white">
        <div className="container-x">
          <SectionHeading eyebrow="Our Machinery" title="Core machine groups" />
          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {machines.map((m, i) => (
              <StaggerItem key={`${i}-${m.name}`}>
                <div className="card group overflow-hidden">
                  <div className="relative aspect-[7/5] overflow-hidden bg-slate-100">
                    <Image
                      src={m.image}
                      alt={m.name}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between p-5">
                    <h3 className="font-display text-lg font-semibold text-ink-900">{m.name}</h3>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                      <Wrench className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {machineryDetails.length > 0 && (
      <section className="section relative overflow-hidden bg-ink-900 text-white">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="container-x relative">
          <SectionHeading
            dark
            eyebrow="Machinery Details"
            title="Complete equipment list"
            text="Every machine on our floor, grouped by function."
          />
          <Stagger className="mt-12 grid gap-6 md:grid-cols-2" stagger={0.1}>
            {machineryDetails.map((g, gi) => (
              <StaggerItem key={`${gi}-${g.group}`}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                  <h3 className="font-display text-lg font-semibold text-brand-400">{g.group}</h3>
                  <ul className="mt-4 divide-y divide-white/10">
                    {g.items.map((item, ii) => (
                      <li key={ii} className="flex items-center gap-3 py-2.5 text-sm text-slate-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
      )}
    </>
  );
}
