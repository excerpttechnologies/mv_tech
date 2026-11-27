import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { getProducts } from "@/lib/products";
import { getCategories } from "@/lib/categories";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/ui/Reveal";
import ProductSidebar from "@/components/products/ProductSidebar";
import ProductCard from "@/components/products/ProductCard";
import EnquireButton from "@/components/products/EnquireButton";

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getProducts()).find((p) => p.slug === slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description[0],
    openGraph: { images: [{ url: product.image }] },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const category = (await getCategories()).find((c) => c.slug === product.category) ?? {
    slug: product.category,
    title: "Our Products",
    short: "Our",
    blurb: "",
  };
  const index = products.findIndex((p) => p.slug === slug);
  const prev = products[(index - 1 + products.length) % products.length];
  const next = products[(index + 1) % products.length];
  const related = products
    .filter((p) => p.category === product.category && p.slug !== slug)
    .slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow={category.title}
        title={product.name}
        crumbs={[{ label: "Our Products", href: "/products" }, { label: product.name }]}
        image={product.image}
      />

      <section className="section bg-white">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-4">
            <ProductSidebar current={slug} />
          </div>

          <div className="order-1 lg:order-2 lg:col-span-8">
            <Reveal>
              <div className="relative aspect-[13/7] overflow-hidden rounded-3xl bg-slate-100">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  priority
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="object-cover"
                />
              </div>
            </Reveal>

            <Reveal delay={0.1} className="mt-10">
              <span className="eyebrow">{category.title}</span>
              <h2 className="heading-lg mt-4 text-ink-900">{product.name}</h2>
              <div className="mt-6 space-y-4">
                {product.description.map((p, i) => (
                  <p key={i} className="prose-muted">
                    {p}
                  </p>
                ))}
              </div>
            </Reveal>

            {product.benefits.length > 0 && (
              <Reveal delay={0.15} className="mt-10 rounded-3xl bg-slate-50 p-7 sm:p-9">
                <h3 className="heading-md text-ink-900">Key Benefits</h3>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {product.benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                      <span className="text-sm font-medium text-ink-900 sm:text-base">{b}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            <Reveal delay={0.2} className="mt-10 flex flex-wrap items-center gap-4">
              <EnquireButton product={product.name} />
              <Link
                href="/contact-us"
                className="rounded-full border border-slate-200 px-7 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-brand-600 hover:text-brand-700"
              >
                Contact us
              </Link>
            </Reveal>

            {/* Prev / next */}
            <div className="mt-14 grid gap-4 border-t border-slate-200 pt-8 sm:grid-cols-2">
              <Link
                href={`/products/${prev.slug}`}
                className="group flex items-center gap-3 rounded-2xl border border-slate-200 p-4 transition hover:border-brand-300 hover:bg-brand-50/40"
              >
                <ArrowLeft className="h-5 w-5 text-slate-400 transition group-hover:-translate-x-1 group-hover:text-brand-700" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Previous</p>
                  <p className="font-display font-semibold text-ink-900">{prev.name}</p>
                </div>
              </Link>
              <Link
                href={`/products/${next.slug}`}
                className="group flex items-center justify-end gap-3 rounded-2xl border border-slate-200 p-4 text-right transition hover:border-brand-300 hover:bg-brand-50/40"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Next</p>
                  <p className="font-display font-semibold text-ink-900">{next.name}</p>
                </div>
                <ArrowRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-700" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section border-t border-slate-200 bg-slate-50">
          <div className="container-x">
            <Reveal>
              <span className="eyebrow">Related</span>
              <h2 className="heading-md mt-3 text-ink-900">More {category.title}</h2>
            </Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.slug} delay={i * 0.08}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
