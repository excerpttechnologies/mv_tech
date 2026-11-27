import type { Metadata } from "next";
import { byCategory, type Category } from "@/data/products";
import { getProducts } from "@/lib/products";
import { getCategories } from "@/lib/categories";
import PageHero from "@/components/ui/PageHero";
import Reveal, { Stagger, StaggerItem } from "@/components/ui/Reveal";
import ProductCard from "@/components/products/ProductCard";

export const metadata: Metadata = {
  title: "Our Products",
  description:
    "Industrial components, valve components and new items manufactured by M.V.TECHNICS: piston rods, yoke pins, guide rods, actuator stems, split collars, gear shafts and more.",
};

/** Section id for products whose category was removed (never a real slug: has a leading underscore). */
const ORPHANS = "_other-products";

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  // One section per category that has visible products, in admin order.
  const order: Category[] = categories.filter((c) => byCategory(products, c.slug).length > 0);
  // Safety net: products whose category no longer exists still get listed.
  const known = new Set(categories.map((c) => c.slug));
  const orphans = products.filter((p) => !known.has(p.category));
  if (orphans.length > 0) {
    order.push({ slug: ORPHANS, title: "Other Products", short: "Other", blurb: "" });
  }
  const itemsFor = (cat: Category) => (cat.slug === ORPHANS ? orphans : byCategory(products, cat.slug));
  return (
    <>
      <PageHero
        eyebrow="Our Products"
        title="Engineered components for demanding applications"
        text="With our vast experience we are offering our products to our clients. Browse by category or jump straight to the component you need."
        crumbs={[{ label: "Our Products" }]}
        image="/images/inner-products/piston-rods.jpg"
      />

      {/* Category jump links */}
      <div className="sticky top-[76px] z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="container-x flex gap-2 overflow-x-auto py-3">
          {order.map((cat) => (
            <a
              key={cat.slug}
              href={`#${cat.slug}`}
              className="shrink-0 rounded-full border border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-700 transition hover:border-brand-600 hover:text-brand-700"
            >
              {cat.title}
              <span className="ml-2 text-xs text-slate-400">{itemsFor(cat).length}</span>
            </a>
          ))}
        </div>
      </div>

      {order.map((cat, i) => (
        <section
          key={cat.slug}
          id={cat.slug}
          className={`section scroll-mt-32 ${i % 2 === 0 ? "bg-white" : "bg-slate-50"}`}
        >
          <div className="container-x">
            <Reveal className="max-w-2xl">
              <span className="eyebrow">{cat.short} components</span>
              <h2 className="heading-lg mt-4 text-ink-900">{cat.title}</h2>
              {cat.blurb && <p className="prose-muted mt-4">{cat.blurb}</p>}
            </Reveal>
            <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" stagger={0.06}>
              {itemsFor(cat).map((p) => (
                <StaggerItem key={p.slug}>
                  <ProductCard product={p} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ))}
    </>
  );
}
