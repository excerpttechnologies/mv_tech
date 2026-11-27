"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ChevronDown, ExternalLink, Eye, Filter, Package, Pencil, Search, Trash2, X } from "lucide-react";
import type { Product } from "@/data/products";
import { removeProduct, toggleProductVisible } from "@/app/admin/actions";
import ActionButton from "./ActionButton";
import { Badge, Card, cardSurface, primaryButton, secondaryButton } from "./ui";

type Group = { slug: string; title: string };

const noopSubscribe = () => () => {};

/** Lower-case text without accents, for forgiving search. */
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * Product list for the admin panel: live search across name, address, category,
 * description and benefits, plus a details popup for each product.
 */
export default function ProductsBrowser({
  groups,
  products,
  categoryOf,
}: {
  groups: Group[];
  products: Product[];
  /** Product id → group slug (products of a removed category go to "_uncategorised"). */
  categoryOf: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [viewing, setViewing] = useState<Product | null>(null);
  const closeDetails = useCallback(() => setViewing(null), []);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleOf = useMemo(() => new Map(groups.map((g) => [g.slug, g.title])), [groups]);

  // "/" focuses the search box (unless typing somewhere else).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key !== "/" || t.closest("input, textarea, select, [contenteditable=true]")) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const terms = fold(query).split(/\s+/).filter(Boolean);
  const matches = (p: Product) => {
    if (terms.length === 0) return true;
    const hay = fold(
      [p.name, p.slug, titleOf.get(categoryOf[p.id!]) ?? "", ...p.description, ...p.benefits, p.visible ? "visible" : "hidden"].join(" "),
    );
    return terms.every((t) => hay.includes(t));
  };
  const inCategory = (p: Product) => category === "all" || categoryOf[p.id!] === category;
  const found = products.filter((p) => inCategory(p) && matches(p));
  const filtering = terms.length > 0 || category !== "all";
  const countIn = (slug: string) => products.filter((p) => categoryOf[p.id!] === slug).length;
  const clearAll = () => {
    setQuery("");
    setCategory("all");
  };

  // Keep the popup in sync after a toggle/refresh (e.g. visibility changed).
  const current = viewing ? (products.find((p) => p.id === viewing.id) ?? null) : null;

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className={`${cardSurface} flex items-center gap-3 px-4 sm:w-80 lg:w-96`}>
          <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQuery("")}
            placeholder="Search products…"
            aria-label="Search products"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-ink-900 outline-none placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                title="Clear search"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            <kbd className="hidden shrink-0 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 sm:inline">
              /
            </kbd>
          )}
        </div>

        <div className={`${cardSurface} relative flex items-center sm:w-60`}>
          <Filter className="pointer-events-none absolute left-4 h-4 w-4 text-slate-400" aria-hidden="true" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="w-full cursor-pointer appearance-none rounded-2xl bg-transparent py-2.5 pr-10 pl-10 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-500/15"
          >
            <option value="all">All categories ({products.length})</option>
            {groups.map((g) => (
              <option key={g.slug} value={g.slug}>
                {g.title} ({countIn(g.slug)})
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 h-4 w-4 text-slate-400" aria-hidden="true" />
        </div>

        {filtering && (
          <div className="flex items-center gap-3 text-sm sm:ml-auto">
            <span className="text-slate-500" aria-live="polite">
              {found.length} of {products.length} products
            </span>
            <button type="button" onClick={clearAll} className="font-semibold text-brand-700 hover:text-brand-800">
              Clear filters
            </button>
          </div>
        )}
      </div>

      {found.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <Search className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 font-display font-semibold text-ink-900">
            {query ? <>No products match “{query}”</> : "No products in this category"}
            {query && category !== "all" && <> in {titleOf.get(category)}</>}
          </p>
          <p className="mt-1 text-sm text-slate-500">Try a different word or category, or clear the filters.</p>
          <button type="button" onClick={clearAll} className={`${secondaryButton} mt-5`}>
            Clear filters
          </button>
        </Card>
      ) : (
        groups.map((cat) => {
          const list = found.filter((p) => categoryOf[p.id!] === cat.slug);
          if (list.length === 0) return null;
          return (
            <Card key={cat.slug} className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-5 py-3">
                <h2 className="font-display text-sm font-semibold text-ink-900">{cat.title}</h2>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-500 ring-1 ring-slate-200">
                  {list.length}
                </span>
              </div>
              <ul className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {list.map((p) => (
                  <ProductCard key={p.id} p={p} onView={() => setViewing(p)} />
                ))}
              </ul>
            </Card>
          );
        })
      )}

      <ProductDetails product={current} category={current ? titleOf.get(categoryOf[current.id!]) : undefined} onClose={closeDetails} />
    </>
  );
}

const iconBtn = "rounded-lg p-1.5 text-slate-400 transition";

/** One product as a compact card: picture, name and address on top; switch and actions below. */
function ProductCard({ p, onView }: { p: Product; onView: () => void }) {
  return (
    <li className="group flex flex-col rounded-xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-[0_4px_16px_-6px_rgb(16_24_40/0.12)]">
      <div className="flex items-center gap-3 p-3">
        <button
          type="button"
          onClick={onView}
          aria-label={`View details of ${p.name}`}
          className={`relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100 transition hover:ring-2 hover:ring-brand-500/40 ${
            p.visible ? "" : "opacity-40 grayscale"
          }`}
        >
          <Image src={p.thumb ?? p.image} alt="" fill sizes="56px" className="object-cover" />
        </button>
        <div className="min-w-0 flex-1">
          <Link
            href={`/admin/products/${p.id}`}
            title={p.name}
            className={`block truncate text-sm font-semibold hover:text-brand-700 ${p.visible ? "text-ink-900" : "text-slate-400"}`}
          >
            {p.name}
          </Link>
          <p className="truncate text-xs text-slate-500" title={`/products/${p.slug}`}>
            {p.visible ? `/products/${p.slug}` : "Hidden · not on the website"}
          </p>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 px-3 py-2">
        <ActionButton
          action={toggleProductVisible.bind(null, p.id!, !p.visible)}
          switchOn={p.visible}
          title={p.visible ? "Visible on website (click to hide)" : "Hidden from website (click to show)"}
          className="-ml-1 flex shrink-0 items-center gap-2 rounded-full py-1 pr-2 pl-1"
        >
          <span
            className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${p.visible ? "bg-brand-600" : "bg-slate-300"}`}
            aria-hidden="true"
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${p.visible ? "left-[18px]" : "left-0.5"}`}
            />
          </span>
          <span className={`text-xs font-semibold ${p.visible ? "text-brand-700" : "text-slate-500"}`}>
            {p.visible ? "Visible" : "Hidden"}
          </span>
        </ActionButton>

        <div className="flex items-center">
          <button type="button" onClick={onView} title="View details" aria-label="View details" className={`${iconBtn} hover:bg-sky-50 hover:text-sky-700`}>
            <Eye className="h-4 w-4" />
          </button>
          {p.visible && (
            <a
              href={`/products/${p.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Open on website"
              aria-label="Open on website"
              className={`${iconBtn} hover:bg-slate-100 hover:text-ink-900`}
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          <Link href={`/admin/products/${p.id}`} title="Edit" aria-label="Edit" className={`${iconBtn} hover:bg-brand-50 hover:text-brand-700`}>
            <Pencil className="h-4 w-4" />
          </Link>
          <ActionButton
            action={removeProduct.bind(null, p.id!)}
            confirm={{
              title: "Delete this product?",
              message: (
                <>
                  <strong className="text-ink-900">{p.name}</strong> will be removed from the website, together with its
                  uploaded image. This cannot be undone.
                </>
              ),
            }}
            title="Delete"
            className="rounded-lg p-1.5 text-red-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </ActionButton>
        </div>
      </div>
    </li>
  );
}

/** Read-only popup with everything about one product. */
function ProductDetails({ product: p, category, onClose }: { product: Product | null; category?: string; onClose: () => void }) {
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = p !== null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {p && (
        <motion.div
          className="fixed inset-0 z-100 flex items-end justify-center p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-ink-950/50" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-details-title"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/5"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Package className="h-4.5 w-4.5" />
                </span>
                <h2 id="product-details-title" className="truncate font-display text-lg font-semibold text-ink-900">
                  {p.name}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto overscroll-contain">
              <div className="grid gap-6 p-6 sm:grid-cols-5">
                <div className="sm:col-span-2">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-900/5">
                    <Image src={p.image} alt={p.name} fill sizes="(min-width: 640px) 280px, 100vw" className="object-cover" />
                  </div>
                </div>
                <dl className="space-y-3 text-sm sm:col-span-3">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">Status</dt>
                    <dd className="mt-1">
                      <Badge tone={p.visible ? "green" : "slate"}>{p.visible ? "Visible on website" : "Hidden"}</Badge>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">Category</dt>
                    <dd className="mt-1 font-medium text-ink-900">{category ?? "Uncategorised"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">Web address</dt>
                    <dd className="mt-1 break-all text-slate-600">/products/{p.slug}</dd>
                  </div>
                </dl>
              </div>

              {p.description.length > 0 && (
                <section className="border-t border-slate-100 px-6 py-5">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">Description</h3>
                  <div className="mt-2 space-y-3 text-sm leading-relaxed text-slate-600">
                    {p.description.map((d, i) => (
                      <p key={i}>{d}</p>
                    ))}
                  </div>
                </section>
              )}

              {p.benefits.length > 0 && (
                <section className="border-t border-slate-100 px-6 py-5">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">Key benefits</h3>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {p.benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
              {p.visible && (
                <a href={`/products/${p.slug}`} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
                  <ExternalLink className="h-4 w-4" /> Open on website
                </a>
              )}
              <Link href={`/admin/products/${p.id}`} className={primaryButton}>
                <Pencil className="h-4 w-4" /> Edit product
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
