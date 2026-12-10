import { getMachinery } from "@/lib/machinery";
import SectionHeading from "@/components/ui/SectionHeading";
import MachineryCarousel from "@/components/home/MachineryCarousel";
import Reveal from "@/components/ui/Reveal";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";

export default async function Machinery() {
  const { texts, machines } = await getMachinery();
  return (
    <section className=" py-12 relative overflow-hidden bg-ink-900 text-white">
      <div className="absolute inset-0 grid-bg opacity-60" />
      <div className="pointer-events-none absolute -bottom-40 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-brand-600/25 blur-[140px]" />
      <div className="container-x relative">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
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

        <MachineryCarousel machines={machines} />
      </div>
    </section>
  );
}
