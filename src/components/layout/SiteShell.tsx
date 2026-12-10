import type { ReactNode } from "react";
import { getProducts } from "@/lib/products";
import { getCategories } from "@/lib/categories";
import { getContactInfo } from "@/lib/settings";
import { getVisibleNav, getVisibleQuickLinks } from "@/lib/nav";
import { getAdmin } from "@/lib/auth";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import { QuoteProvider } from "@/components/forms/QuoteModal";
import { SiteDataProvider } from "@/components/layout/SiteData";
import VisitTracker from "@/components/layout/VisitTracker";

/** Public-site chrome: header, footer, quote modal and WhatsApp button. */
export default async function SiteShell({ children }: { children: ReactNode }) {
  const [products, categories, contact, admin, nav, footerLinks] = await Promise.all([
    getProducts(),
    getCategories(),
    getContactInfo(),
    getAdmin(),
    getVisibleNav(),
    getVisibleQuickLinks(),
  ]);
  const navProducts = products.map(({ slug, name, category }) => ({ slug, name, category }));
  return (
    <SiteDataProvider value={{ contact, products: navProducts, categories, isAdmin: Boolean(admin), nav, footerLinks }}>
      <QuoteProvider>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer products={products} categories={categories} contact={contact} links={footerLinks} />
        <WhatsAppButton number={contact.whatsapp} />
        <VisitTracker />
      </QuoteProvider>
    </SiteDataProvider>
  );
}
