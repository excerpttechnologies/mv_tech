"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Category, ProductCategory } from "@/data/products";
import type { ContactInfo } from "@/lib/settings";
import type { NavItem } from "@/data/site";

export type NavProduct = { slug: string; name: string; category: ProductCategory };

type SiteData = {
  contact: ContactInfo;
  products: NavProduct[];
  categories: Category[];
  isAdmin: boolean;
  /** Main navbar items currently shown (Admin → Navbar menus controls which ones). */
  nav: NavItem[];
  /** Footer quick links currently shown (same on/off switches as the navbar). */
  footerLinks: NavItem[];
};

const SiteDataContext = createContext<SiteData | null>(null);

/** Database-backed site data for client components (header menus, contact bar). */
export function SiteDataProvider({ value, children }: { value: SiteData; children: ReactNode }) {
  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error("useSiteData must be used inside <SiteDataProvider>");
  return ctx;
}
