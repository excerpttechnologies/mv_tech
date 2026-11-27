import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCsrContent } from "@/lib/page-content";
import SectionHeading from "@/components/ui/SectionHeading";
import { Stagger, StaggerItem } from "@/components/ui/Reveal";

export default async function Csr() {
  const { section, women, environment } = await getCsrContent();
  const cards = [
    { ...women, href: "/women-empowerment" },
    { ...environment, href: "/social-responsibility" },
  ];
  return (
    <section id="csr" className="section scroll-mt-20 bg-white">
      <div className="container-x">
        <SectionHeading
          eyebrow={section.eyebrow}
          title={section.title}
          text={section.text}
          align="center"
        />
        <Stagger className="mt-12 grid gap-6 md:grid-cols-2" stagger={0.15}>
          {cards.map((c) => (
            <StaggerItem key={c.href}>
              <Link href={c.href} className="card group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-300 hover:shadow-glow sm:flex-row">
                <div className="relative aspect-[4/3] sm:aspect-auto sm:w-2/5">
                  <Image
                    src={c.image}
                    alt={c.title}
                    fill
                    sizes="(min-width: 768px) 20vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="font-display text-xl font-semibold text-ink-900 group-hover:text-brand-700">
                    {c.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{c.text}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                    Learn more
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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
