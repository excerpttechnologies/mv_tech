import type { ReactNode } from "react";
import { getProducts } from "@/lib/products";
import { getCategories } from "@/lib/categories";
import {
  getContactInfo,
  getPublicSectionSettings,
} from "@/lib/settings";
import { getAdmin } from "@/lib/auth";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import { QuoteProvider } from "@/components/forms/QuoteModal";
import { SiteDataProvider } from "@/components/layout/SiteData";
import VisitTracker from "@/components/layout/VisitTracker";

export default async function SiteShell({
  children,
}: {
  children: ReactNode;
}) {
  const [products, categories, contact, admin, publicSections] =
    await Promise.all([
      getProducts(),
      getCategories(),
      getContactInfo(),
      getAdmin(),
      getPublicSectionSettings(),
    ]);

  const nav = products.map(({ slug, name, category }) => ({
    slug,
    name,
    category,
  }));

  return (
    <SiteDataProvider
      value={{
        contact,
        products: nav,
        categories,
        isAdmin: Boolean(admin),
        innovationEnabled: publicSections.innovationEnabled,
        industryEnabled: publicSections.industryEnabled,
        careerEnabled: publicSections.careerEnabled,
      }}
    >
      <QuoteProvider>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer
          products={products}
          categories={categories}
          contact={contact}
          innovationEnabled={publicSections.innovationEnabled}
          industryEnabled={publicSections.industryEnabled}
          careerEnabled={publicSections.careerEnabled}
        />
        <WhatsAppButton number={contact.whatsapp} />
        <VisitTracker />
      </QuoteProvider>
    </SiteDataProvider>
  );
}