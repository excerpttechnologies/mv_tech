import type { NextConfig } from "next";

/**
 * Old static-site URLs (page.html) are permanently redirected to the new
 * routes so existing links and search results keep working.
 */
const pageRedirects: Record<string, string> = {
  "index.html": "/",
  "about-us.html": "/about-us",
  "manufacturing-facilities.html": "/manufacturing-facilities",
  "reaserch-development.html": "/research-development",
  "our-machinery.html": "/our-machinery",
  "industry.html": "/industry",
  "innovation.html": "/innovation",
  "career.html": "/career",
  "client.html": "/clients",
  "contact-us.html": "/contact-us",
  "social-responsibility.html": "/social-responsibility",
  "women-empowerment.html": "/women-empowerment",
};

const productRedirects: Record<string, string> = {
  "stem-clamps": "stem-clamps",
  "impeller-wear-rings": "impeller-wear-rings",
  "clevis-hooks": "clevis-hooks",
  "end-post-base": "end-post-base",
  "piston-rods": "piston-rods",
  "yoke-pins": "yoke-pins",
  "guide-rod": "guide-rod",
  "actuator-stem": "actuator-stem",
  "split-collars": "split-collars",
  "gear-shaft": "gear-shaft",
  "shafts-manfacturing": "shafts-manufacturing",
  pistons: "pistons",
  castings: "castings",
  "valves-component": "valves-component",
  shafts: "shafts",
  "split-clamp-id-matching": "split-clamp-id-matching",
  "galvanized-hook": "galvanized-hook",
  "machine-tool": "machine-tool",
  "machine-components": "machine-components",
  "semi-holder-tools": "semi-holder-tools",
  "precision-spare-parts": "precision-spare-parts",
  "customised-tools": "customised-tools",
};

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      ...Object.entries(pageRedirects).map(([from, to]) => ({
        source: `/${from}`,
        destination: to,
        permanent: true,
      })),
      ...Object.entries(productRedirects).map(([from, to]) => ({
        source: `/${from}.html`,
        destination: `/products/${to}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
