import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Cog, FlaskConical } from "lucide-react";
import { getCapabilities } from "@/lib/capabilities";
import { Stagger, StaggerItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

export default async function Capabilities() {
  const { section, manufacturing, research } = await getCapabilities();
  const cards = [
    {
      href: "/manufacturing-facilities",
      icon: Cog,
      title: manufacturing.title,
      text: manufacturing.summary,
      image: manufacturing.image,
    },
    {
      href: "/research-development",
      icon: FlaskConical,
      title: research.title,
      text: research.summary,
      image: research.image,
    },
  ];
  return (
    <section id="capabilities" className="section scroll-mt-24 bg-white">
      <div className="container-x">
        <SectionHeading
          eyebrow={section.eyebrow}
          title={section.title}
          align="center"
        />
        <Stagger className="mt-12 grid gap-6 lg:grid-cols-2" stagger={0.15}>
          {cards.map(({ href, icon: Icon, title, text, image }) => (
            <StaggerItem key={href}>
              <Link
                href={href}
                className="group relative block aspect-[16/11] overflow-hidden rounded-3xl bg-ink-900 text-white transition-all duration-500 hover:-translate-y-1.5 hover:shadow-glow sm:aspect-[16/9]"
              >
                <Image
                  src={image}
                  alt={title}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-linear-to-t from-ink-950 via-ink-950/50 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-end p-7 sm:p-9">
                  <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-2xl font-semibold sm:text-3xl">{title}</h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                    {text}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-400">
                    Read more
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
