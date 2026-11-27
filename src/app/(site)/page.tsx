import ScrollProgress from "@/components/ui/ScrollProgress";
import Hero from "@/components/home/Hero";
import Welcome from "@/components/home/Welcome";
import Stats from "@/components/home/Stats";
import ProductsShowcase from "@/components/home/ProductsShowcase";
import Capabilities from "@/components/home/Capabilities";
import Machinery from "@/components/home/Machinery";
import Csr from "@/components/home/Csr";
import Clients from "@/components/home/Clients";
import ContactCta from "@/components/home/ContactCta";
import { getHomeContent } from "@/lib/home";
import { getProducts } from "@/lib/products";
import { getCategories } from "@/lib/categories";
import { byCategory } from "@/data/products";

export default async function HomePage() {
  const [home, products, categories] = await Promise.all([
    getHomeContent(),
    getProducts(),
    getCategories(),
  ]);
  // Live counts for "automatic" stats: visible products, and categories that have them.
  const counts = {
    products: products.length,
    categories: categories.filter((c) => byCategory(products, c.slug).length > 0).length,
  };
  const stats = home.stats.map((s) => ({
    value: s.source === "manual" ? s.value : counts[s.source],
    prefix: s.prefix,
    suffix: s.suffix,
    label: s.label.replaceAll("{products}", String(counts.products)).replaceAll("{categories}", String(counts.categories)),
    animate: s.animate,
  }));
  return (
    <>
      <ScrollProgress />
      <Hero slides={home.hero} />
      <Welcome about={home.about} />
      <Stats stats={stats} />
      <ProductsShowcase />
      <Capabilities />
      <Machinery />
      <Csr />
      <Clients />
      <ContactCta />
    </>
  );
}
