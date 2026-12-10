import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { mainNav, quickLinks, type NavItem } from "@/data/site";
import { connectDb, isDbConfigured, reportDbError } from "./db";
import { SettingModel } from "./models";

/**
 * Which items of the main navbar (header menu + mobile drawer) are shown on
 * the public website. Stored as the list of *hidden* hrefs, so a freshly
 * added menu item with no saved value yet is shown by default — "default
 * all menus on" needs no migration.
 */
const KEY = "nav-visibility";

async function readHidden(): Promise<Set<string>> {
  await connectDb();
  const doc = await SettingModel.findById(KEY).lean<{ value?: string[] }>();
  return new Set(Array.isArray(doc?.value) ? doc.value : []);
}

/** Public read (cached per request); falls back to showing every menu item. */
export const getVisibleNav = cache(async (): Promise<NavItem[]> => {
  await connection();
  if (!isDbConfigured()) return mainNav;
  try {
    const hidden = await readHidden();
    return mainNav.filter((item) => !hidden.has(item.href));
  } catch (err) {
    reportDbError("nav", err);
    return mainNav;
  }
});

/** Footer "Quick Links": every menu, minus the ones switched off in Admin → Navbar menus. */
export const getVisibleQuickLinks = cache(async (): Promise<NavItem[]> => {
  await connection();
  if (!isDbConfigured()) return quickLinks;
  try {
    const hidden = await readHidden();
    return quickLinks.filter((item) => !hidden.has(item.href));
  } catch (err) {
    reportDbError("nav", err);
    return quickLinks;
  }
});

/* ---------- Admin ---------- */

export type NavMenuItem = NavItem & { visible: boolean };

/** Every main-nav item with its current on/off state, in menu order. */
export async function getNavSettingsAdmin(): Promise<NavMenuItem[]> {
  const hidden = await readHidden();
  const all = [...quickLinks, ...mainNav.filter((m) => !quickLinks.some((q) => q.href === m.href))];
  return all.map((item) => ({ ...item, visible: !hidden.has(item.href) }));
}

/** Shows or hides one navbar menu item on the public website. */
export async function setNavItemVisible(href: string, visible: boolean) {
  await connectDb();
  const hidden = await readHidden();
  if (visible) hidden.delete(href);
  else hidden.add(href);
  await SettingModel.updateOne({ _id: KEY }, { $set: { value: Array.from(hidden) } }, { upsert: true });
}
