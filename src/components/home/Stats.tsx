"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";

function Counter({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => Math.round(v).toLocaleString("en-IN"));

  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, value, { duration: 1.8, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [inView, mv, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      <motion.span>{text}</motion.span>
      {suffix}
    </span>
  );
}

/** A stat ready to show: value already resolved (manual or live count). */
export type ShownStat = { value: number; prefix: string; suffix: string; label: string; animate: boolean };

export default function Stats({ stats }: { stats: ShownStat[] }) {
  return (
    <section className="relative border-y border-slate-200 bg-slate-50">
      <div className="container-x grid grid-cols-2 divide-slate-200 lg:grid-cols-4 lg:divide-x">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.08 }}
            whileHover={{ y: -4 }}
            className="group px-4 py-10 text-center lg:px-8"
          >
            <p className="font-display text-4xl font-semibold text-ink-900 sm:text-5xl">
              {!s.animate ? (
                <span className="tabular-nums">
                  {s.prefix}
                  {s.value}
                  {s.suffix}
                </span>
              ) : (
                <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} />
              )}
            </p>
            <motion.span
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-3 block h-0.5 w-10 origin-center rounded-full bg-linear-to-r from-brand-600 to-accent-400 transition-all duration-300 group-hover:w-16"
            />
            <p className="mt-3 text-sm text-slate-600">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
