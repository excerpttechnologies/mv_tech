import type { Metadata } from "next";
import ProductForm from "@/components/admin/ProductForm";
import { getCategories } from "@/lib/categories";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  const categories = await getCategories();
  return (
    <div className="space-y-6">
      <PageHeader title="Add product" text="The product will be published on the website as soon as you save it." />
      <ProductForm categories={categories} />
    </div>
  );
}
