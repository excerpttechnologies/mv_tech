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

      <section id="register" className="section scroll-mt-24 bg-white">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our Machinery"
            title="Machine register"
            text={`${machines.length} machines with make, code, capacity and purpose.`}
          />

          {/* Grid view: non-scrollable, 4 cards per row, with 3D Flip animation on hover */}
          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {machines.map((m, i) => (
              <StaggerItem key={`${i}-${m.code}-${m.name}`}>
                <div className="group h-[320px] w-full [perspective:1000px]">
                  <div className="relative h-full w-full rounded-3xl transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] shadow-sm hover:shadow-xl">

                    {/* FRONT FACE */}
                    <div className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-3.5 backdrop-blur [backface-visibility:hidden]">
                      <div className="relative h-44 overflow-hidden rounded-2xl bg-linear-to-b from-slate-50 to-slate-100">
                        {m.image ? (
                          <Image
                            src={m.image}
                            alt={m.name}
                            fill
                            sizes="300px"
                            className="object-contain p-3 transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center text-brand-600/30">
                            <Wrench className="h-12 w-12 transition-transform duration-700 ease-out group-hover:rotate-12" />
                          </span>
                        )}
                        <span className="absolute left-3 top-3 rounded-full bg-ink-900/90 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-brand-400">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {m.code && (
                          <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink-900 shadow-xs">
                            {m.code}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col pt-3">
                        <h3 className="font-display text-base font-semibold leading-snug text-ink-900">
                          {m.name}
                        </h3>
                        {m.make && (
                          <p className="mt-0.5 text-xs font-semibold text-brand-700">
                            {m.make}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* BACK FACE (3D Flip Details) */}
                    <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-brand-500/50 bg-ink-900 p-5 text-white [transform:rotateY(180deg)] [backface-visibility:hidden] shadow-2xl">
                      <div>
                        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                          <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                            #{String(i + 1).padStart(2, "0")}{m.code ? ` • ${m.code}` : ""}
                          </span>
                          <span className="text-[10px] font-mono tracking-widest uppercase text-brand-400">
                            Specifications
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-base font-bold leading-snug text-white">
                          {m.name}
                        </h3>

                        {m.make && (
                          <p className="mt-1 text-xs font-medium text-brand-400">
                            Make: {m.make}
                          </p>
                        )}

                        <div className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300 max-h-[140px] overflow-y-auto pr-1">
                          {m.capacity && (
                            <div>
                              <span className="font-semibold text-white">Capacity / Range: </span>
                              <span>{m.capacity}</span>
                            </div>
                          )}
                          {m.purpose && (
                            <div>
                              <span className="font-semibold text-white">Purpose / Remarks: </span>
                              <span>{m.purpose}</span>
                            </div>
                          )}
                          {!m.capacity && !m.purpose && (
                            <p className="italic text-slate-400">Standard factory machinery equipment.</p>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/10 flex items-center justify-end">
                        <span className="text-[11px] font-medium text-slate-400">M.V. Technics</span>
                      </div>
                    </div>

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
