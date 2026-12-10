"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Factory, Layers, Settings } from "lucide-react";
import type { HeroSlide } from "@/lib/home";
import { heroSlides as defaultSlides } from "@/data/content";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";
import { useQuote } from "@/components/forms/QuoteModal";

const INTERVAL = 7000;
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** The built-in banners shipped with the site; anything else was uploaded in Admin → Home page. */
const isBuiltIn = (src: string) => src === "/images/home-banner/1.mp4";

const facts = [
  { icon: Factory, a: "Oil & Gas", b: "Petrochemical" },
  { icon: Settings, a: "Engineering", b: "Manufacturing" },
  { icon: Layers, a: "Alloy · Stainless", b: "Duplex · Super Duplex" },
];

/**
 * Off-screen warm-up for every slide's media, mounted once for the whole
 * slider's lifetime (outside the AnimatePresence that swaps slides in/out).
 *
 * Only the *active* slide's picture is ever rendered by HeroVisual, so
 * without this, slide 2/3's image doesn't start downloading until the
 * moment the slider switches to it — and because it isn't marked
 * `priority`, the browser lazy-loads it. If that download+decode takes
 * longer than the slide's fade/scale-in animation (0.8s), the animation
 * finishes with nothing to paint yet, and nothing then forces a repaint
 * once the image *does* finish loading — so the visual stays blank until
 * an unrelated UI event happens to repaint the page. Preloading every
 * slide's media up front means it is already decoded and cached well
 * before the slider ever reveals it.
 */
function HeroPreload({ slides }: { slides: HeroSlide[] }) {
  return (
    <div aria-hidden className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0">
      {slides.map((s, i) => {
        if (isBuiltIn(s.src)) return null;
        if (s.kind === "video") {
          // eslint-disable-next-line jsx-a11y/media-has-caption
          return <video key={`${i}-${s.src}`} src={s.src} muted preload="auto" />;
        }
        return (
          <div key={`${i}-${s.src}`} className="relative h-px w-px">
            <Image src={s.src} alt="" fill loading="eager" sizes="(min-width: 1024px) 50vw, 90vw" />
          </div>
        );
      })}
    </div>
  );
}

/** Right-hand picture: the built-in valve artwork, or an uploaded image/video inside the same slanted frame. */
function HeroImage({ src, fallback }: { src: string; fallback?: string }) {
  const [current, setCurrent] = useState(src);
  return (
    <Image
      src={current}
      alt=""
      fill
      priority
      sizes="(min-width: 1024px) 50vw, 90vw"
      className="object-cover"
      onError={() => {
        if (fallback && current !== fallback) setCurrent(fallback);
      }}
    />
  );
}

function HeroVisual({
  slide,
  index,
  priority,
}: {
  slide: HeroSlide;
  index: number;
  priority: boolean;
}) {
  if (isBuiltIn(slide.src)) {
    return (
      <Image
        src="/images/hero/hero-valve.png"
        alt="Industrial valve at a refinery"
        width={848}
        height={770}
        priority={priority}
        sizes="(min-width: 1024px) 50vw, 90vw"
        className="h-auto w-full"
      />
    );
  }
  return (
    <div className="relative aspect-[848/770] w-full">
      <span className="absolute top-[15%] right-[1%] h-[50%] w-[27%] -skew-x-[18deg] rounded-3xl bg-linear-to-b from-brand-200 to-brand-500/80" />
      <span className="absolute -bottom-4  left-[2%] h-[24%] w-[16%] skew-x-[28deg] rotate-45 rounded-xl bg-linear-to-b from-brand-300 to-brand-500" />
      <div className="absolute inset-[4%_7%_2%_6%] overflow-hidden bg-brand-100 [clip-path:polygon(30%_0,100%_0,68%_100%,0_100%)]">
        {slide.kind === "video" ? (
          <video
            className="h-full w-full object-cover"
            src={slide.src}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={slide.poster}
          />
        ) : (
          <HeroImage src={slide.src} fallback={defaultSlides[index]?.src} />
        )}
      </div>
    </div>
  );
}

export default function Hero({ slides: heroSlides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const { openQuote } = useQuote();

  useEffect(() => {
    const id = setInterval(
      () => setActive((i) => (i + 1) % heroSlides.length),
      INTERVAL,
    );
    return () => clearInterval(id);
  }, [active, heroSlides.length]);

  const slide = heroSlides[active];
  // The last word of the title is highlighted in the brand colour with a hand-drawn underline.
  const words = slide.title.trim().split(/\s+/);
  const last = words.pop() ?? "";
  const lead = words.join(" ");

  const item = (y: number) => ({
    hidden: { opacity: 0, y },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.25 } },
  });

  return (
    <section className="relative isolate overflow-hidden bg-linear-to-br from-white via-brand-50/60 to-brand-100/70">
      <HeroPreload slides={heroSlides} />
      {/* Soft background shapes */}
      <div className="pointer-events-none absolute -top-40 -right-32 -z-10 h-[620px] w-[620px] animate-float-slow rounded-full bg-brand-200/40 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 -z-10 h-[420px] w-[420px] animate-float rounded-full bg-brand-100/80 blur-[100px]" />
      <svg
        className="pointer-events-none absolute -left-[3%] bottom-0 -z-10 h-32 w-[106%] animate-sway text-brand-200/50"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 78C200 28 420 112 700 66s520-48 740-8V120H0Z"
          fill="currentColor"
        />
      </svg>
      <svg
        className="pointer-events-none absolute -left-[3%] bottom-0 -z-10 h-20 w-[106%] animate-sway text-brand-100 [animation-delay:-5s] [animation-direction:alternate-reverse]"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 60C260 110 520 20 820 62s420 34 620-10V120H0Z"
          fill="currentColor"
        />
      </svg>

      <div className="container-x grid items-center gap-8 pt-28 pb-32 md:pt-44 lg:min-h-[100svh] lg:grid-cols-[1fr_1.05fr] lg:gap-4 lg:pb-36">
        {/* Copy */}
        <div className="max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial="hidden"
              animate="show"
              exit="exit"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.1 } },
                exit: { transition: { staggerChildren: 0.04 } },
              }}
            >
              <motion.span
                variants={item(14)}
                className="inline-flex items-center gap-2.5 rounded-full bg-brand-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-900 ring-1 ring-brand-100 sm:text-[13px]"
              >
                <Settings className="h-4 w-4 animate-spin-slow text-brand-600" />
                {slide.eyebrow}
              </motion.span>
              <motion.h1
                variants={item(26)}
                className="heading-xl mt-7 text-balance text-ink-900"
              >
                {lead && <>{lead} </>}
                <span className="relative inline-block text-brand-600">
                  {last}
                  <svg
                    className="absolute -bottom-3 left-0 h-3.5 w-[85%] text-brand-600"
                    viewBox="0 0 200 14"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M2 9C40 3 80 13 120 7s58-4 78 0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{
                        duration: 0.9,
                        delay: 0.7,
                        ease: "easeOut",
                      }}
                    />
                  </svg>
                </span>
              </motion.h1>
              <motion.p
                variants={item(18)}
                className="mt-9 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg"
              >
                {slide.text}
              </motion.p>
            </motion.div>
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <ButtonLink href="/products" size="lg">
              Explore our products <ArrowIcon />
            </ButtonLink>
            <motion.button
              type="button"
              onClick={() => openQuote()}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex animate-pulse-ring items-center gap-2 rounded-full border border-brand-600 bg-white/80 px-8 py-4 text-base font-semibold text-brand-700 transition-colors hover:bg-brand-50"
            >
              Get a quote
            </motion.button>
          </motion.div>

          {/* Slide indicators */}
          <div className="mt-14 flex items-center gap-3">
            {heroSlides.map((s, i) => (
              <button
                key={`${i}-${s.title}`}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show slide ${i + 1}`}
                aria-current={i === active}
                className="relative h-1.5 w-12 overflow-hidden rounded-full bg-brand-200/70"
              >
                {i === active && (
                  <motion.span
                    key={`bar-${active}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: INTERVAL / 1000, ease: "linear" }}
                    className="absolute inset-0 origin-left rounded-full bg-brand-600"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Visual */}
        <div className="relative mx-auto w-full max-w-[640px] lg:max-w-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, x: 30, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{
                  duration: 7,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <HeroVisual key={`${active}-${slide.src}`} slide={slide} index={active} priority />
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Floating fact cards */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="absolute right-0 bottom-[6%] z-10 hidden w-[15.5rem] flex-col gap-3 sm:flex lg:-right-2 xl:w-64"
          >
            {facts.map(({ icon: Icon, a, b }, i) => (
              <motion.div
                key={a}
                animate={{ y: [0, -6, 0] }}
                transition={{
                  duration: 5 + i,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.6,
                }}
                whileHover={{ scale: 1.04, x: -6 }}
                className="flex cursor-default items-center gap-3.5 rounded-2xl bg-white/95 px-4 py-3 shadow-[0_18px_40px_-16px_rgb(7_17_43/0.35)] ring-1 ring-brand-100 backdrop-blur"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-sm font-semibold text-ink-900">
                    {a}
                  </span>
                  <span className="block text-xs text-slate-500">{b}</span>
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
