"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Category, ProductCategory } from "@/data/products";
import type { ContactInfo } from "@/lib/settings";

export type NavProduct = {
  slug: string;
  name: string;
  category: ProductCategory;
};

type SiteData = {
  contact: ContactInfo;
  products: NavProduct[];
  categories: Category[];
  isAdmin: boolean;
  innovationEnabled: boolean;
  industryEnabled: boolean;
  careerEnabled: boolean;
};

const SiteDataContext = createContext<SiteData | null>(null);

export function SiteDataProvider({
  value,
  children,
}: {
  value: SiteData;
  children: ReactNode;
}) {
  return (
    <SiteDataContext.Provider value={value}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);

  if (!ctx) {
    throw new Error("useSiteData must be used inside <SiteDataProvider>");
  }

  return ctx;
}