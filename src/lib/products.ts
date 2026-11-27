import "server-only";
import { isValidObjectId } from "mongoose";
import { connection } from "next/server";
import { cache } from "react";
import { seedProducts, type Product, type ProductCategory } from "@/data/products";
import { connectDb, isDbConfigured, reportDbError } from "./db";
import { MetaModel, ProductModel, type ProductDoc } from "./models";

export type ProductInput = {
  name: string;
  slug: string;
  category: ProductCategory;
  image: string;
  description: string[];
  benefits: string[];
};

const toProduct = (d: ProductDoc): Product => ({
  id: d._id.toString(),
  slug: d.slug,
  name: d.name,
  category: d.category,
  image: d.image,
  thumb: d.thumb || undefined,
  description: d.description ?? [],
  benefits: d.benefits ?? [],
  visible: d.visible !== false,
});

/** Connects and makes sure the original catalogue has been imported. */
async function ready() {
  await connectDb();
  await seedOnce();
}

/** Copies the original catalogue into MongoDB the very first time only. */
async function seedOnce() {
  const res = await MetaModel.updateOne(
    { _id: "products-seeded" },
    { $setOnInsert: { at: new Date() } },
    { upsert: true },
  );
  if (res.upsertedCount !== 1) return;
  await ProductModel.insertMany(
    seedProducts.map((p, i) => ({ ...p, order: i })),
    { ordered: false },
  ).catch((err) => console.error("[products] seeding failed", err));
}

const fallback = (): Product[] => seedProducts.map((p) => ({ ...p, id: p.slug }));

const sorted = (filter: Record<string, unknown> = {}) =>
  ProductModel.find(filter).sort({ order: 1, createdAt: 1 }).lean<ProductDoc[]>();

/** Products switched to "Hidden" in the admin panel never reach the public site. */
const PUBLIC = { visible: { $ne: false } };

/**
 * Public read: every visible product in display order (falls back to the
 * static catalogue). Cached per request, as layout, page and metadata all
 * need it. Everything public (pages, menus, footer, sitemap) goes through this.
 */
export const getProducts = cache(async (): Promise<Product[]> => {
  await connection();
  if (!isDbConfigured()) return fallback();
  try {
    await ready();
    return (await sorted(PUBLIC)).map(toProduct);
  } catch (err) {
    reportDbError("products", err);
    return fallback();
  }
});

/* ---------- Admin ---------- */

export async function listProductsAdmin() {
  await ready();
  return (await sorted()).map(toProduct);
}

export async function getProductById(id: string) {
  if (!isValidObjectId(id)) return null;
  await ready();
  const doc = await ProductModel.findById(id).lean<ProductDoc>();
  return doc ? toProduct(doc) : null;
}

export async function slugTaken(slug: string, exceptId?: string) {
  await ready();
  const filter: Record<string, unknown> = { slug };
  if (exceptId && isValidObjectId(exceptId)) filter._id = { $ne: exceptId };
  return Boolean(await ProductModel.exists(filter));
}

export async function createProduct(input: ProductInput) {
  await ready();
  const last = await ProductModel.findOne().sort({ order: -1 }).select("order").lean<{ order: number }>();
  const doc = await ProductModel.create({ ...input, order: (last?.order ?? -1) + 1 });
  return doc._id.toString();
}

/** Returns the previous version so the caller can clean up a replaced image. */
export async function updateProduct(id: string, input: ProductInput) {
  if (!isValidObjectId(id)) return null;
  await ready();
  const prev = await ProductModel.findById(id).lean<ProductDoc>();
  if (!prev) return null;
  await ProductModel.updateOne(
    { _id: id },
    prev.image === input.image
      ? { $set: input }
      : // A new image replaces the old separate thumbnail too.
        { $set: input, $unset: { thumb: "" } },
    { runValidators: true },
  );
  return toProduct(prev);
}

export async function deleteProduct(id: string) {
  if (!isValidObjectId(id)) return null;
  await ready();
  const prev = await ProductModel.findByIdAndDelete(id).lean<ProductDoc>();
  return prev ? toProduct(prev) : null;
}

export async function setProductVisible(id: string, visible: boolean) {
  if (!isValidObjectId(id)) return;
  await ready();
  await ProductModel.updateOne({ _id: id }, { $set: { visible } });
}

export async function countProducts() {
  await ready();
  return ProductModel.countDocuments();
}
