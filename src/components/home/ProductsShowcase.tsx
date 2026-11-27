import { getProducts } from "@/lib/products";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal, { Stagger, StaggerItem } from "@/components/ui/Reveal";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";
import ProductCard from "@/components/products/ProductCard";

/** Home page showcase: the first 6 products in catalogue order. */
const MAX_ON_HOME = 6;

export default async function ProductsShowcase() {
  const products = await getProducts();
  const homeProducts = products.slice(0, MAX_ON_HOME);
  if (homeProducts.length === 0) return null;
  return (
    <section className="section bg-slate-50">
      <div className="container-x">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Our Products"
            title="Precision components, built to critical standards"
            text="With our vast experience we are offering our products to our clients."
          />
          <Reveal delay={0.15}>
            <ButtonLink href="/products" variant="outline">
              View all products <ArrowIcon />
            </ButtonLink>
          </Reveal>
        </div>

        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {homeProducts.map((p) => (
            <StaggerItem key={p.slug}>
              <ProductCard product={p} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
