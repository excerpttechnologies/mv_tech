import Image from "next/image";
import { GraduationCap, Leaf, Users } from "lucide-react";
import { getCsrContent } from "@/lib/page-content";
import PageHero from "@/components/ui/PageHero";
import Reveal, { Stagger, StaggerItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

const icons = [GraduationCap, Users, Leaf];

/** Shared layout of the Women Empowerment and Social Responsibility pages. */
export default async function CsrPage({ page }: { page: "women" | "environment" }) {
  const content = await getCsrContent();
  const { pageTitle: title, pageEyebrow: eyebrow, image, text: intro } = content[page];
  const { story, commitments } = content;
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} text={intro} crumbs={[{ label: title }]} image={image} />

      <section className="section bg-white">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
              <Image
                src={image}
                alt={title}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <div>
            <Reveal>
              <span className="eyebrow">{title}</span>
              <h2 className="heading-lg mt-4 text-ink-900">{story.heading}</h2>
            </Reveal>
            <div className="mt-6 space-y-4">
              {story.paragraphs.map((p, i) => (
                <Reveal key={i} delay={0.08 * (i + 1)}>
                  <p className="prose-muted">{p}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {commitments.groups.length > 0 && (
      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading eyebrow={commitments.eyebrow} title={commitments.title} align="center" />
          <Stagger className="mt-12 grid gap-6 md:grid-cols-3">
            {commitments.groups.map((c, i) => {
              const Icon = icons[i % icons.length];
              return (
                <StaggerItem key={i}>
                  <div className="card h-full p-7">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-5 font-display text-xl font-semibold text-ink-900">{c.title}</h3>
                    <ul className="mt-4 space-y-3">
                      {c.items.map((item, j) => (
                        <li key={j} className="flex gap-3 text-sm leading-relaxed text-slate-600">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>
      )}
    </>
  );
}
