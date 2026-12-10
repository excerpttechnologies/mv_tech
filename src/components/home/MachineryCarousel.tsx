"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Cog, Wrench } from "lucide-react";
import type { Machine } from "@/lib/machinery";

export default function MachineryCarousel({
  machines,
}: {
  machines: Machine[];
}) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [isHovered, setIsHovered] = useState(false);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 });
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, machines.length]);

  // Automatic smooth looping scroll when not hovered
  useEffect(() => {
    if (isHovered) return;
    const el = track.current;
    if (!el) return;

    const interval = setInterval(() => {
      if (!track.current || isHovered) return;
      const { scrollLeft, scrollWidth, clientWidth } = track.current;
      const maxScroll = scrollWidth - clientWidth;

      const firstCol = track.current.querySelector(".snap-start") as HTMLElement | null;
      const gap = firstCol ? parseFloat(getComputedStyle(firstCol).columnGap) || 16 : 16;
      const step = firstCol ? firstCol.offsetWidth + gap : 320;

      if (scrollLeft >= maxScroll - 10) {
        track.current.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.current.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isHovered]);

  const go = (dir: -1 | 1) => {
    const el = track.current;
    if (!el) return;
    const firstCol = el.querySelector(".snap-start") as HTMLElement | null;
    const gap = firstCol ? parseFloat(getComputedStyle(el).columnGap) || 16 : 16;
    const scrollAmount = firstCol ? firstCol.offsetWidth + gap : 320;
    el.scrollBy({ left: dir * scrollAmount, behavior: "smooth" });
  };

  const columns = Math.ceil(machines.length / 2);

  return (
    <div
      className="mt-10"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-sm text-slate-400">
          <span className="font-semibold text-white">{machines.length}</span>{" "}
          machines · auto-scrolls (hover any card to pause & view 3D details)
        </p>
        <div className="flex gap-2">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => go(d)}
              disabled={d === -1 ? edge.start : edge.end}
              aria-label={d === -1 ? "Previous machines" : "Next machines"}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-brand-400 hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-white/15 disabled:hover:bg-white/5"
            >
              {d === -1 ? (
                <ArrowLeft className="h-4 w-4" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={track}
        onScroll={measure}
        tabIndex={0}
        aria-label={`Machinery gallery, ${columns} columns`}
        className="-mx-4 snap-x snap-mandatory overflow-x-auto scroll-smooth px-4 pb-6 [-ms-overflow-style:none] [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:-mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        <div className="grid w-max grid-flow-col grid-rows-2 gap-4 lg:gap-5 [perspective:1000px]">
          {machines.map((m, i) => (
            <div
              key={`${i}-${m.code}-${m.name}`}
              className={`group [perspective:1000px] w-[72vw] sm:w-[320px] lg:w-[300px] h-[310px] ${
                i % 2 === 0 ? "snap-start" : ""
              }`}
            >
              <div className="relative h-full w-full rounded-3xl transition-all duration-705 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] shadow-xl">

                {/* FRONT FACE */}
                <Link
                  href="/our-machinery#register"
                  className="absolute inset-0 flex flex-col rounded-3xl border border-white/10 bg-white/[0.06] p-2.5 backdrop-blur [backface-visibility:hidden] hover:border-brand-400/60 hover:bg-white/10 hover:shadow-[0_24px_50px_-20px_rgb(10_92_224/0.6)]"
                >
                  <div className="relative h-36 overflow-hidden rounded-2xl bg-linear-to-b from-white to-slate-200 sm:h-40">
                    {m.image ? (
                      <Image
                        src={m.image}
                        alt={m.name}
                        fill
                        sizes="320px"
                        className="object-contain p-3 transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-brand-600/30">
                        <Cog className="h-16 w-16 transition-transform duration-700 group-hover:rotate-90" />
                      </span>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-ink-900/85 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-brand-400">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {m.code && (
                      <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink-900">
                        {m.code}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col px-2.5 pt-3 pb-2">
                    <p className="font-display text-base font-semibold leading-snug">
                      {m.name}
                    </p>
                    {m.make && (
                      <p className="mt-0.5 text-xs font-medium text-brand-400">
                        {m.make}
                      </p>
                    )}
                    {m.capacity && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {m.capacity}
                      </p>
                    )}
                  </div>
                </Link>

                {/* BACK FACE (3D Flip Details) */}
                <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-brand-400/40 bg-ink-900/95 p-5 backdrop-blur [transform:rotateY(180deg)] [backface-visibility:hidden] text-white shadow-2xl">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                        #{String(i + 1).padStart(2, "0")} {m.code ? `• ${m.code}` : ""}
                      </span>
                      <span className="text-[10px] text-brand-300 uppercase tracking-widest font-mono">Specs</span>
                    </div>
                    <h3 className="mt-3 font-display text-base font-bold text-white leading-snug">
                      {m.name}
                    </h3>
                    {m.make && (
                      <p className="text-xs font-medium text-brand-400 mt-0.5">
                        Maker: {m.make}
                      </p>
                    )}
                    <div className="mt-3 space-y-2 text-xs text-slate-300 max-h-[110px] overflow-y-auto pr-1">
                      {m.capacity && (
                        <div>
                          <span className="font-semibold text-white">Capacity: </span>
                          <span>{m.capacity}</span>
                        </div>
                      )}
                      {m.purpose && (
                        <div>
                          <span className="font-semibold text-white">Purpose: </span>
                          <span>{m.purpose}</span>
                        </div>
                      )}
                      {!m.capacity && !m.purpose && (
                        <p className="text-slate-400 italic">No additional specifications listed for this machine.</p>
                      )}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                    <Link
                      href="/our-machinery#register"
                      className="text-xs font-semibold text-brand-400 hover:text-brand-300 underline underline-offset-4"
                    >
                      View in Register →
                    </Link>
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
