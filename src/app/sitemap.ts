import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { getProducts } from "@/lib/products";

const staticRoutes = [
  "",
  "/about-us",
  "/products",
  "/manufacturing-facilities",
  "/research-development",
  "/our-machinery",
  "/industry",
  "/innovation",
  "/career",
  "/contact-us",
  "/social-responsibility",
  "/women-empowerment",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const products = await getProducts();
  return [
    ...staticRoutes.map((path) => ({
      url: `${site.url}${path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...products.map((p) => ({
      url: `${site.url}/products/${p.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
