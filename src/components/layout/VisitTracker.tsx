"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Sends one anonymous page-view beacon per page navigation (respects Do Not Track). */
export default function VisitTracker() {
  const pathname = usePathname();
  // React (dev mode) runs effects twice; send one beacon per page, not two.
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    if (navigator.doNotTrack === "1") return;
    if (lastSent.current === pathname) return;
    lastSent.current = pathname;
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
