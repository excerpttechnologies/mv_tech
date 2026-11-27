"use client";

import Link from "next/link";
import { useActionState, useState, useTransition, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import type { Category, Product } from "@/data/products";
import { saveProduct } from "@/app/admin/actions";
import ImageUpload from "./ImageUpload";
import CategoryManager from "./CategoryManager";
import { Card, FieldLabel, Notice, inputClass, primaryButton, secondaryButton } from "./ui";

export default function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const [state, formAction] = useActionState(saveProduct.bind(null, product?.id ?? null), undefined);
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState(product?.category ?? "");
  // Categories created from this form, shown before the page data refreshes.
  const [extra, setExtra] = useState<Category[]>([]);
  const options = [...categories, ...extra.filter((e) => !categories.some((c) => c.slug === e.slug))];

  // Submit manually so the form keeps what was typed when validation fails.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-3">
      <Card className="space-y-5 p-5 sm:p-6 lg:col-span-2">
        {state?.error && <Notice tone="red">{state.error}</Notice>}

        <FieldLabel label="Product name" required>
          <input name="name" required maxLength={120} defaultValue={product?.name} className={inputClass} />
        </FieldLabel>

        <FieldLabel
          label="URL slug"
          hint="Leave empty to create it from the name. Used in the page address: /products/your-slug"
        >
          <input
            name="slug"
            maxLength={80}
            defaultValue={product?.slug}
            placeholder="e.g. piston-rods"
            className={inputClass}
          />
        </FieldLabel>

        <div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="product-category" className="text-sm font-medium text-ink-900">
              Category <span className="text-brand-600">*</span>
            </label>
            <CategoryManager
              trigger="link"
              onCreated={(c) => {
                setExtra((list) => (list.some((x) => x.slug === c.slug) ? list : [...list, c]));
                setCategory(c.slug);
              }}
            />
          </div>
          <select
            id="product-category"
            name="category"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
          >
            <option value="" disabled>
              Choose a category
            </option>
            {options.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <FieldLabel label="Description" required hint="Separate paragraphs with an empty line.">
          <textarea
            name="description"
            required
            rows={7}
            maxLength={6000}
            defaultValue={product?.description.join("\n\n")}
            className={inputClass}
          />
        </FieldLabel>

        <FieldLabel label="Key benefits" hint="One benefit per line (shown as a checklist on the product page).">
          <textarea
            name="benefits"
            rows={4}
            maxLength={2000}
            defaultValue={product?.benefits.join("\n")}
            placeholder={"High durability\nPrecision finish\nCorrosion resistant"}
            className={inputClass}
          />
        </FieldLabel>
      </Card>

      <div className="space-y-6">
        <Card className="p-5 sm:p-6">
          <span className="text-sm font-medium text-ink-900">
            Product image <span className="text-brand-600">*</span>
          </span>
          <ImageUpload name="image" defaultValue={product?.image} onUploadingChange={setUploading} />
        </Card>

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={pending || uploading} className={primaryButton}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {product ? "Save changes" : "Add product"}
          </button>
          <Link href="/admin/products" className={secondaryButton}>
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}
