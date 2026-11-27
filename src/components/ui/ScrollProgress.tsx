"use client";

import { motion, useScroll, useSpring } from "motion/react";

/** Thin brand-coloured bar at the top of the page showing scroll progress. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-linear-to-r from-brand-600 via-brand-400 to-accent-400"
    />
  );
}
