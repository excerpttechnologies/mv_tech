import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { byCategory, type Category } from "@/data/products";
import { listCategoriesAdmin } from "@/lib/categories";
import { listProductsAdmin } from "@/lib/products";
import { removeProduct, toggleProductVisible } from "@/app/admin/actions";
import ActionButton from "@/components/admin/ActionButton";
import CategoryManager from "@/components/admin/CategoryManager";
import { Card, EmptyState, Notice, PageHeader, inputClass, primaryButton, secondaryButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Products" };

/** Reads a single value from a query-string param (which may repeat). */
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const sp = await searchParams;
  const { saved, deleted } = sp;
  const q = one(sp.q).trim();
  const catFilter = one(sp.cat);
  const status = one(sp.status);
  const sort = one(sp.sort);
  const [products, categories] = await Promise.all([listProductsAdmin(), listCategoriesAdmin()]);
  // Products whose category was removed are grouped at the end so they stay editable.
  const known = new Set(categories.map((c) => c.slug));
  const groups: Category[] = [...categories];
  if (products.some((p) => !known.has(p.category))) {
    groups.push({ slug: "_uncategorised", title: "Uncategorised", short: "", blurb: "" });
  }

  // Filters (search, status, sort) narrow the list; the category filter narrows the groups.
  const needle = q.toLowerCase();
  let filtered = products.filter((p) => {
    if (needle && !p.name.toLowerCase().includes(needle) && !p.slug.toLowerCase().includes(needle)) return false;
    if (status === "visible" && !p.visible) return false;
    if (status === "hidden" && p.visible) return false;
    return true;
  });
  if (sort === "name-asc") filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "name-desc") filtered = [...filtered].sort((a, b) => b.name.localeCompare(a.name));
  const itemsFor = (cat: Category) =>
    cat.slug === "_uncategorised" ? filtered.filter((p) => !known.has(p.category)) : byCategory(filtered, cat.slug);
  const shownGroups = groups.some((g) => g.slug === catFilter) ? groups.filter((g) => g.slug === catFilter) : groups;
  const matches = shownGroups.reduce((n, g) => n + itemsFor(g).length, 0);
  const filtersActive = Boolean(q || catFilter || status || sort);
  const hidden = products.filter((p) => !p.visible).length;
  const shown = products.length - hidden;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        text={`${shown} product${shown === 1 ? "" : "s"} visible on the website${hidden ? ` · ${hidden} hidden` : ""}.`}
        actions={
          <>
            <CategoryManager categories={categories} />
            <Link href="/admin/products/new" className={primaryButton}>
              <Plus className="h-4 w-4" /> Add product
            </Link>
          </>
        }
      />
      {saved && <Notice>Product saved. The website has been updated.</Notice>}
      {deleted && <Notice>Product deleted. It has been removed from the website.</Notice>}

      {products.length === 0 ? (
        <EmptyState
          title="No products yet"
          text="Add your first product and it will appear on the website straight away."
          action={
            <Link href="/admin/products/new" className={primaryButton}>
              <Plus className="h-4 w-4" /> Add product
            </Link>
          }
        />
      ) : (
        <>
          <Card className="p-4">
            <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))_auto] lg:items-end">
              <label className="block">
                <span className="text-xs font-medium text-slate-500">Search</span>
                <span className="relative block">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 mt-[3px] h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    name="q"
                    defaultValue={q}
                    placeholder="Product name or URL"
                    className={`${inputClass} pl-10`}
                  />
                </span>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-500">Category</span>
                <select name="cat" defaultValue={catFilter} className={inputClass}>
                  <option value="">All categories</option>
                  {groups.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-500">Status</span>
                <select name="status" defaultValue={status} className={inputClass}>
                  <option value="">All</option>
                  <option value="visible">Visible</option>
                  <option value="hidden">Hidden</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-500">Sort by</span>
                <select name="sort" defaultValue={sort} className={inputClass}>
                  <option value="">Default order</option>
                  <option value="name-asc">Name A–Z</option>
                  <option value="name-desc">Name Z–A</option>
                </select>
              </label>
              <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
                <button type="submit" className={primaryButton}>
                  Apply
                </button>
                {filtersActive && (
                  <Link href="/admin/products" className={secondaryButton}>
                    Clear
                  </Link>
                )}
              </div>
            </form>
            {filtersActive && (
              <p className="mt-3 text-xs text-slate-500">
                Showing {matches} of {products.length} product{products.length === 1 ? "" : "s"}.
              </p>
            )}
          </Card>

          {matches === 0 ? (
            <EmptyState
              title="No products match your filters"
              text="Try a different search or clear the filters to see every product."
              action={
                <Link href="/admin/products" className={secondaryButton}>
                  Clear filters
                </Link>
              }
            />
          ) : (
        shownGroups.map((cat) => {
          const list = itemsFor(cat);
          if (list.length === 0) return null;
          return (
            <Card key={cat.slug} className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-5 py-3">
                <h2 className="font-display text-sm font-semibold text-ink-900">{cat.title}</h2>
                <span className="text-xs text-slate-500">{list.length}</span>
              </div>
              <ul className="grid gap-2 p-3 sm:grid-cols-2 2xl:grid-cols-3">
                {list.map((p) => (
                  <li key={p.id} className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-white p-2 transition hover:border-slate-200 hover:shadow-sm">
                    <div
                      className={`relative h-10 w-12 shrink-0 overflow-hidden rounded-md bg-slate-100 transition ${
                        p.visible ? "" : "opacity-40 grayscale"
                      }`}
                    >
                      <Image src={p.thumb ?? p.image} alt="" fill sizes="48px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/products/${p.id}`}
                        title={p.name}
                        className={`block truncate text-sm font-medium hover:text-brand-700 ${
                          p.visible ? "text-ink-900" : "text-slate-400"
                        }`}
                      >
                        {p.name}
                      </Link>
                      <p className="truncate text-[11px] text-slate-500">
                        {p.visible ? `/products/${p.slug}` : "Hidden"}
                      </p>
                    </div>
                    <ActionButton
                      action={toggleProductVisible.bind(null, p.id!, !p.visible)}
                      switchOn={p.visible}
                      title={p.visible ? "Visible on website (click to hide)" : "Hidden from website (click to show)"}
                      className="group/sw shrink-0 rounded-full p-1"
                    >
                      <span
                        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                          p.visible ? "bg-brand-600" : "bg-slate-300"
                        }`}
                        aria-hidden="true"
                      >
                        <span
                          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
                            p.visible ? "left-[18px]" : "left-0.5"
                          }`}
                        />
                      </span>
                    </ActionButton>
                    <div className="flex items-center">
                      <Link
                        href={`/admin/products/${p.id}`}
                        title="Edit"
                        aria-label="Edit"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-brand-700"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <ActionButton
                        action={removeProduct.bind(null, p.id!)}
                        confirm={{
                          title: "Delete this product?",
                          message: (
                            <>
                              <strong className="text-ink-900">{p.name}</strong> will be removed from the website,
                              together with its uploaded image. This cannot be undone.
                            </>
                          ),
                        }}
                        title="Delete"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </ActionButton>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })
          )}
        </>
      )}
    </div>
  );
}
