import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { Category } from "@/data/products";
import { listCategoriesAdmin } from "@/lib/categories";
import { listProductsAdmin } from "@/lib/products";
import CategoryManager from "@/components/admin/CategoryManager";
import ProductsBrowser from "@/components/admin/ProductsBrowser";
import { EmptyState, Notice, PageHeader, primaryButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const { saved, deleted } = await searchParams;
  const [products, categories] = await Promise.all([listProductsAdmin(), listCategoriesAdmin()]);
  // Products whose category was removed are grouped at the end so they stay editable.
  const known = new Set(categories.map((c) => c.slug));
  const groups: Category[] = [...categories];
  if (products.some((p) => !known.has(p.category))) {
    groups.push({ slug: "_uncategorised", title: "Uncategorised", short: "", blurb: "" });
  }
  const hidden = products.filter((p) => !p.visible).length;
  const shown = products.length - hidden;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        text={`${shown} product${shown === 1 ? "" : "s"} visible on the website${hidden ? ` · ${hidden} hidden` : ""}.`}
        actions={
          <>
            <CategoryManager categories={categories} />
            <Link href="/admin/products/new" className={primaryButton}>
              <Plus className="h-4 w-4" /> Add product
            </Link>
          </>
        }
      />
      {saved && <Notice>Product saved. The website has been updated.</Notice>}
      {deleted && <Notice>Product deleted. It has been removed from the website.</Notice>}

      {products.length === 0 ? (
        <EmptyState
          title="No products yet"
          text="Add your first product and it will appear on the website straight away."
          action={
            <Link href="/admin/products/new" className={primaryButton}>
              <Plus className="h-4 w-4" /> Add product
            </Link>
          }
        />
      ) : (
        <ProductsBrowser
          groups={groups.map(({ slug, title }) => ({ slug, title }))}
          products={products}
          categoryOf={Object.fromEntries(products.map((p) => [p.id!, known.has(p.category) ? p.category : "_uncategorised"]))}
        />
      )}
    </div>
  );
}
