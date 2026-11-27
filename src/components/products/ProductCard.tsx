"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/data/products";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="group relative h-full"
    >
      <Link
        href={`/products/${product.slug}`}
        className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm transition-all duration-300 hover:border-brand-300 hover:shadow-md"
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-100">
          <Image
            src={product.thumb ?? product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-t from-ink-950/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>
        <div className="flex flex-1 flex-col px-2.5 pt-3 pb-1.5">
          <h3 className="font-display text-base font-semibold text-ink-900 transition-colors group-hover:text-brand-700">
            {product.name}
          </h3>
          <p className="mt-1 line-clamp-2 flex-1 text-[13px] leading-relaxed text-slate-600">
            {product.description[0]}
          </p>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-[13px] font-semibold text-brand-700">View details</span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-all duration-300 group-hover:rotate-45 group-hover:bg-brand-600 group-hover:text-white">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
