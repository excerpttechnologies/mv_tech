import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { getProductById } from "@/lib/products";
import { getCategories } from "@/lib/categories";
import { removeProduct } from "@/app/admin/actions";
import ProductForm from "@/components/admin/ProductForm";
import ActionButton from "@/components/admin/ActionButton";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const [product, categories] = await Promise.all([getProductById(id), getCategories()]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit product"
        text={product.name}
        actions={
          <ActionButton
            action={removeProduct.bind(null, id)}
            redirectTo="/admin/products?deleted=1"
            confirm={{
              title: "Delete this product?",
              message: (
                <>
                  <strong className="text-ink-900">{product.name}</strong> will be removed from the website, together
                  with its uploaded image. This cannot be undone.
                </>
              ),
            }}
            className="rounded-full px-4 py-2.5 text-sm font-semibold text-red-600 ring-1 ring-inset ring-red-200 transition hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" /> Delete product
          </ActionButton>
        }
      />
      <ProductForm product={product} categories={categories} />
    </div>
  );
}
