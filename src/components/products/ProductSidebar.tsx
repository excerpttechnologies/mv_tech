"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { byCategory } from "@/data/products";
import { useSiteData } from "@/components/layout/SiteData";

export default function ProductSidebar({ current }: { current: string }) {
  const { products, categories } = useSiteData();
  const order = categories.filter((c) => byCategory(products, c.slug).length > 0);
  return (
    <aside className="card sticky top-28 overflow-hidden">
      <div className="border-b border-slate-100 bg-slate-50 px-6 py-4">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-ink-900">
          All Products
        </p>
      </div>
      <nav className="max-h-[70vh] overflow-y-auto p-3" aria-label="Products">
        {order.map((cat) => (
          <div key={cat.slug} className="mb-3">
            <p className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
              {cat.title}
            </p>
            <ul>
              {byCategory(products, cat.slug).map((p) => {
                const active = p.slug === current;
                return (
                  <li key={p.slug}>
                    <Link
                      href={`/products/${p.slug}`}
                      className={`relative block rounded-lg px-3 py-2 text-sm transition-colors ${
                        active
                          ? "font-semibold text-brand-700"
                          : "text-slate-700 hover:bg-slate-50 hover:text-brand-700"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="sidebar-active"
                          className="absolute inset-0 rounded-lg bg-brand-50"
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        />
                      )}
                      <span className="relative">{p.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
