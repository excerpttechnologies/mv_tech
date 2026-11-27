import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { seedCategories, type Category } from "@/data/products";
import { connectDb, isDbConfigured, reportDbError } from "./db";
import { CategoryModel, MetaModel, ProductModel, type CategoryDoc } from "./models";

const toCategory = (d: CategoryDoc): Category => ({
  slug: d.slug,
  title: d.title,
  short: d.short || d.title.split(/\s+/)[0],
  blurb: d.blurb ?? "",
});

/** Copies the original three categories into MongoDB the very first time only. */
async function seedOnce() {
  const res = await MetaModel.updateOne(
    { _id: "categories-seeded" },
    { $setOnInsert: { at: new Date() } },
    { upsert: true },
  );
  if (res.upsertedCount !== 1) return;
  await CategoryModel.insertMany(
    seedCategories.map((c, i) => ({ ...c, order: i })),
    { ordered: false },
  ).catch((err) => console.error("[categories] seeding failed", err));
}

async function ready() {
  await connectDb();
  await seedOnce();
}

const sorted = () => CategoryModel.find().sort({ order: 1, createdAt: 1 }).lean<CategoryDoc[]>();

/** Public read: all categories in display order (falls back to the originals). */
export const getCategories = cache(async (): Promise<Category[]> => {
  await connection();
  if (!isDbConfigured()) return seedCategories;
  try {
    await ready();
    return (await sorted()).map(toCategory);
  } catch (err) {
    reportDbError("categories", err);
    return seedCategories;
  }
});

/* ---------- Admin ---------- */

export type CategoryWithCount = Category & { count: number };

/** Categories with how many products (visible or hidden) use each. */
export async function listCategoriesAdmin(): Promise<CategoryWithCount[]> {
  await ready();
  const [cats, counts] = await Promise.all([
    sorted(),
    ProductModel.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$category", n: { $sum: 1 } } }]),
  ]);
  const bySlug = new Map(counts.map((c) => [c._id, c.n]));
  return cats.map((c) => ({ ...toCategory(c), count: bySlug.get(c.slug) ?? 0 }));
}

export async function categoryExists(slug: string) {
  await ready();
  return Boolean(await CategoryModel.exists({ slug }));
}

const slugify = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

export class CategoryError extends Error {}

/** Creates a category and returns it. The slug is made unique automatically. */
export async function createCategory(input: { title: string; blurb: string }): Promise<Category> {
  await ready();
  const title = input.title.trim();
  if (!title) throw new CategoryError("Please enter a category name.");
  const clash = await CategoryModel.exists({ title: { $regex: `^${escapeRegex(title)}$`, $options: "i" } });
  if (clash) throw new CategoryError(`A category called "${title}" already exists.`);

  const base = slugify(title) || "category";
  let slug = base;
  for (let i = 2; await CategoryModel.exists({ slug }); i++) slug = `${base}-${i}`;

  const last = await CategoryModel.findOne().sort({ order: -1 }).select("order").lean<{ order: number }>();
  const doc = await CategoryModel.create({
    slug,
    title,
    short: title.split(/\s+/)[0],
    blurb: input.blurb.trim(),
    order: (last?.order ?? -1) + 1,
  });
  return toCategory(doc.toObject());
}

const escapeRegex = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Renames / re-describes a category. The slug stays, so products and links keep working. */
export async function updateCategory(slug: string, input: { title: string; blurb: string }): Promise<Category> {
  await ready();
  const title = input.title.trim();
  if (!title) throw new CategoryError("Please enter a category name.");
  const clash = await CategoryModel.exists({
    slug: { $ne: slug },
    title: { $regex: `^${escapeRegex(title)}$`, $options: "i" },
  });
  if (clash) throw new CategoryError(`A category called "${title}" already exists.`);
  const doc = await CategoryModel.findOneAndUpdate(
    { slug },
    { $set: { title, short: title.split(/\s+/)[0], blurb: input.blurb.trim() } },
    { returnDocument: "after" },
  ).lean<CategoryDoc>();
  if (!doc) throw new CategoryError("This category no longer exists.");
  return toCategory(doc);
}

/**
 * Deletes a category. If products still use it they are first moved to
 * `moveTo`, so no product is ever left without a category.
 */
export async function deleteCategory(slug: string, moveTo?: string) {
  await ready();
  const inUse = await ProductModel.countDocuments({ category: slug });
  if (inUse > 0) {
    if (!moveTo || moveTo === slug) {
      throw new CategoryError(`Choose where to move its ${inUse} product${inUse === 1 ? "" : "s"}.`);
    }
    if (!(await CategoryModel.exists({ slug: moveTo }))) {
      throw new CategoryError("The category to move products into no longer exists.");
    }
    await ProductModel.updateMany({ category: slug }, { $set: { category: moveTo } });
  }
  await CategoryModel.deleteOne({ slug });
}
