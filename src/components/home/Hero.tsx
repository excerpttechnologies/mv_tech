"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ChevronDown, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import type { HeroSlide } from "@/lib/home";
import { site } from "@/data/site";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";
import { useQuote } from "@/components/forms/QuoteModal";

const INTERVAL = 7000;

export default function Hero({ slides: heroSlides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const { openQuote } = useQuote();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-8%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    const id = setInterval(() => setActive((i) => (i + 1) % heroSlides.length), INTERVAL);
    return () => clearInterval(id);
  }, [active, heroSlides.length]);

  useEffect(() => {
    if (active >= heroSlides.length) setActive(0);
  }, [active, heroSlides.length]);

  const slide = heroSlides[active];
  const isSlideOne = active === 0;

  return (
    <section ref={sectionRef} className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink-950 text-white">
      {/* Backgrounds */}
      <motion.div
        style={{ y: bgY }}
        className={isSlideOne ? "absolute inset-0" : "absolute inset-x-0 -top-[10%] -bottom-[10%]"}
      >
      <AnimatePresence mode="sync">
        <motion.div
          key={active}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.2 }, scale: { duration: 8, ease: "linear" } }}
          className="absolute inset-0"
        >
          {slide.kind === "video" ? (
            // Uploaded videos may be MP4 or WebM, so let the browser detect the type.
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
            <Image
              src={slide.src}
              alt=""
              fill
              priority={active === 0}
              sizes="100vw"
              className={isSlideOne ? "object-cover object-[50%_50%]" : "object-cover"}
            />
          )}
        </motion.div>
      </AnimatePresence>
      </motion.div>
      <div
        className={isSlideOne
          ? "absolute inset-0 bg-[linear-gradient(90deg,rgba(3,18,38,.72)_0%,rgba(4,25,50,.46)_36%,rgba(5,40,70,.10)_72%,rgba(3,15,30,.14)_100%)]"
          : "absolute inset-0 bg-[linear-gradient(90deg,rgba(4,18,38,.96)_0%,rgba(6,30,58,.82)_42%,rgba(6,38,68,.18)_72%,rgba(3,15,30,.42)_100%)]"
        }
      />
      <div
        className={isSlideOne
          ? "absolute inset-0 bg-[linear-gradient(180deg,rgba(3,12,28,.18)_0%,transparent_28%,transparent_68%,rgba(3,12,28,.52)_100%)]"
          : "absolute inset-0 bg-[linear-gradient(180deg,rgba(3,12,28,.32)_0%,transparent_25%,transparent_68%,rgba(3,12,28,.72)_100%)]"
        }
      />
      <div
        className={isSlideOne
          ? "absolute inset-0 opacity-10 [background-image:radial-gradient(circle_at_78%_38%,rgba(47,204,137,.16),transparent_22%)]"
          : "absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_78%_38%,rgba(47,204,137,.20),transparent_22%),linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] [background-size:auto,48px_48px,48px_48px]"
        }
      />

      {!isSlideOne && <div className="pointer-events-none absolute -bottom-36 -left-52 h-[430px] w-[55%] rounded-[50%] border-[3px] border-brand-400/70 shadow-[0_-18px_48px_rgba(16,185,129,.12)]" />}
      {!isSlideOne && <div className="pointer-events-none absolute -bottom-24 -left-20 h-[260px] w-[68%] rounded-[50%] border border-brand-300/25" />}

      {/* Content */}
      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="container-x relative z-10 pt-44 pb-24 sm:pt-48 lg:pt-52 lg:pb-28">
        <div className="max-w-[760px]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-300/40 bg-[#08182a]/75 px-4 py-2 text-xs font-medium shadow-[0_12px_40px_rgba(0,0,0,.18)] backdrop-blur-md"
          >
            <ShieldCheck className="h-4 w-4 text-brand-400" />
            Certified {site.certification}
            <span className="mx-1 h-3 w-px bg-white/30" />
            <span className="text-accent-400">{site.anniversary}</span>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial="hidden"
              animate="show"
              exit="exit"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.12 } },
                exit: { transition: { staggerChildren: 0.05 } },
              }}
            >
              <motion.span
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  show: { opacity: 1, y: 0 },
                  exit: { opacity: 0, y: -10 },
                }}
                className="eyebrow text-brand-400"
              >
                {slide.eyebrow}
              </motion.span>
              <motion.h1
                variants={{
                  hidden: { opacity: 0, y: 28 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
                  exit: { opacity: 0, y: -14, transition: { duration: 0.3 } },
                }}
                className="heading-xl mt-5 max-w-[720px] text-balance text-[44px] leading-[1.02] sm:text-6xl lg:text-[64px]"
              >
                {slide.title}
              </motion.h1>
              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
                  exit: { opacity: 0, y: -10, transition: { duration: 0.3 } },
                }}
                className="mt-6 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg"
              >
                {slide.text}
              </motion.p>
            </motion.div>
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <ButtonLink href="/products" size="lg">
              Explore our products <ArrowIcon />
            </ButtonLink>
            <button
              type="button"
              onClick={() => openQuote()}
              className="group inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#08182a]/35 px-8 py-4 text-base font-semibold backdrop-blur-md transition hover:border-brand-400/60 hover:bg-white/10"
            >
              Get a quote
            </button>
          </motion.div>
        </div>

        {/* Slide indicators */}
        <div className="mt-12 flex items-center gap-3 sm:mt-14">
          {heroSlides.map((s, i) => (
            <button
              key={`${i}-${s.title}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show slide ${i + 1}`}
              aria-current={i === active}
              className="relative h-1 w-10 overflow-hidden rounded-full bg-white/25 sm:w-12"
            >
              {i === active && (
                <motion.span
                  key={`bar-${active}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: INTERVAL / 1000, ease: "linear" }}
                  className="absolute inset-0 origin-left rounded-full bg-brand-400"
                />
              )}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Floating fact cards */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.7 }}
        className="absolute right-12 bottom-28 hidden flex-col gap-3 2xl:right-20 xl:flex"
      >
        {[
          ["Oil & Gas", "Petrochemical"],
          ["Engineering", "Manufacturing"],
          ["Alloy · Stainless", "Duplex · Super Duplex"],
        ].map(([a, b], i) => (
          <motion.div
            key={a}
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 }}
            className="min-w-[210px] rounded-2xl border border-white/15 bg-[#071526]/75 px-5 py-3 backdrop-blur-xl"
          >
            <p className="font-display text-sm font-semibold">{a}</p>
            <p className="text-xs text-slate-300">{b}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.a
        href="#welcome"
        aria-label="Scroll to content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 6, 0] }}
        transition={{ opacity: { delay: 1.2 }, y: { duration: 1.8, repeat: Infinity } }}
        className="absolute bottom-7 left-1/2 z-20 -translate-x-1/2 text-white/70 hover:text-brand-300"
      >
        <ChevronDown className="h-6 w-6" />
      </motion.a>

      {/* Navigation arrows */}
      <div className="absolute top-1/2 left-3 z-20 -translate-y-1/2 sm:left-5">
        <button
          onClick={() => setActive((active - 1 + heroSlides.length) % heroSlides.length)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#071526]/55 text-white shadow-lg backdrop-blur-md transition hover:border-brand-400/70 hover:bg-brand-600/30"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      </div>
      <div className="absolute top-1/2 right-3 z-20 -translate-y-1/2 sm:right-5">
        <button
          onClick={() => setActive((active + 1) % heroSlides.length)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#071526]/55 text-white shadow-lg backdrop-blur-md transition hover:border-brand-400/70 hover:bg-brand-600/30"
          aria-label="Next slide"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
