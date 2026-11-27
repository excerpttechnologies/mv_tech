import Image from "next/image";
import { getHomeExtras, getIndustryPage } from "@/lib/page-content";
import Reveal from "@/components/ui/Reveal";
import Gallery from "@/components/ui/Gallery";

/** Moving client-logo strip (home page and About Us). Logos are managed under Admin → Industry & Clients. */
export async function ClientsMarquee() {
  const { clients } = await getIndustryPage();
  if (clients.items.length === 0) return null;
  const loop = [...clients.items, ...clients.items];
  return (
    <div>
      <Reveal className="text-center">
        {clients.eyebrow && <p className="eyebrow justify-center">{clients.eyebrow}</p>}
        <h2 className="heading-md mt-3 text-ink-900">{clients.stripTitle}</h2>
      </Reveal>
      <div className="mask-fade-x mt-10 overflow-hidden">
        <div className="flex w-max animate-marquee items-center gap-8 hover:[animation-play-state:paused]">
          {loop.map((c, i) => (
            <div
              key={i}
              className="flex h-24 w-56 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 grayscale transition hover:grayscale-0"
            >
              <Image
                src={c.icon}
                alt={c.text}
                width={229}
                height={79}
                className="h-auto max-h-14 w-auto object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function Clients() {
  const { certs } = await getHomeExtras();
  return (
    <section className="section border-t border-slate-200 bg-slate-50">
      <div className="container-x">
        <ClientsMarquee />

        <div className="mt-20 grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            {certs.eyebrow && <p className="eyebrow">{certs.eyebrow}</p>}
            <h2 className="heading-md mt-3 text-ink-900">{certs.title}</h2>
            {certs.text && <p className="prose-muted mt-4">{certs.text}</p>}
            {certs.badges.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-6">
                {certs.badges.map((b, i) => (
                  <Image key={i} src={b.icon} alt={b.text} width={110} height={72} className="h-16 w-auto" />
                ))}
              </div>
            )}
          </Reveal>
          {certs.certificates.length > 0 && (
            <Reveal delay={0.15}>
              <Gallery
                images={certs.certificates.map((c) => c.icon)}
                alt="Certificate"
                columns={2}
                aspect="square"
              />
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
