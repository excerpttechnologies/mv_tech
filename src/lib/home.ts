// import "server-only";
// import { connection } from "next/server";
// import { cache } from "react";
// import { heroSlides as defaultSlides, stats as defaultStats, welcome } from "@/data/content";
// import { connectDb, isDbConfigured, reportDbError } from "./db";
// import { SettingModel } from "./models";

// /**
//  * Editable home-page content (Admin → Home page). Stored as documents in the
//  * `settings` collection; until something is saved, the original website text
//  * is used, so nothing changes on the site by default.
//  */

// export type HeroSlide = {
//   /** "video" slides keep the built-in background video; images can be uploaded. */
//   kind: "image" | "video";
//   src: string;
//   poster?: string;
//   eyebrow: string;
//   title: string;
//   text: string;
// };

// export type AboutContent = {
//   heading: string;
//   paragraphs: string[];
//   image: string;
//   badgeTitle: string;
//   badgeText: string;
//   materials: string[];
//   heatTreatment: string[];
// };

// export type StatSource = "manual" | "products" | "categories";

// export type StatItem = {
//   source: StatSource;
//   /** Used when source is "manual". */
//   value: number;
//   prefix: string;
//   suffix: string;
//   /** May contain {products} and {categories}, replaced with live counts. */
//   label: string;
//   /** Count up from 0 when scrolled into view (off for years / standards). */
//   animate: boolean;
// };

// export type HomeContent = { hero: HeroSlide[]; about: AboutContent; stats: StatItem[] };

// export const DEFAULT_HOME: HomeContent = {
//   hero: defaultSlides.map((s) => ({ ...s })),
//   about: {
//     heading: welcome.heading,
//     paragraphs: welcome.paragraphs,
//     image: "/images/mob-banner/1.jpg",
//     badgeTitle: "20 Years of Excellence",
//     badgeText: "Trusted by clients across India and beyond",
//     materials: welcome.materials,
//     heatTreatment: welcome.heatTreatment,
//   },
//   stats: defaultStats.map((s, i) => ({
//     // "22 product lines across 3 categories" is kept in sync with the catalogue.
//     source: i === 1 ? "products" : "manual",
//     value: s.value,
//     prefix: "prefix" in s ? (s.prefix ?? "") : "",
//     suffix: s.suffix ?? "",
//     label: i === 1 ? "Product lines across {categories} categories" : s.label,
//     animate: !("plain" in s && s.plain),
//   })),
// };

// const KEYS = { hero: "home-hero", about: "home-about", stats: "home-stats" } as const;
// type Section = keyof typeof KEYS;

// async function readSection<S extends Section>(section: S): Promise<HomeContent[S]> {
//   await connectDb();
//   const doc = await SettingModel.findById(KEYS[section]).lean<{ value: HomeContent[S] }>();
//   return doc?.value ?? DEFAULT_HOME[section];
// }

// /** Public read (cached per request); falls back to the original content. */
// export const getHomeContent = cache(async (): Promise<HomeContent> => {
//   await connection();
//   if (!isDbConfigured()) return DEFAULT_HOME;
//   try {
//     const [hero, about, stats] = await Promise.all([readSection("hero"), readSection("about"), readSection("stats")]);
//     return { hero: hero.length ? hero : DEFAULT_HOME.hero, about, stats };
//   } catch (err) {
//     reportDbError("home", err);
//     return DEFAULT_HOME;
//   }
// });

// /* ---------- Admin ---------- */

// export async function getHomeContentAdmin(): Promise<HomeContent> {
//   const [hero, about, stats] = await Promise.all([readSection("hero"), readSection("about"), readSection("stats")]);
//   return { hero, about, stats };
// }

// export async function saveHomeSection<S extends Section>(section: S, value: HomeContent[S]) {
//   await connectDb();
//   await SettingModel.updateOne({ _id: KEYS[section] }, { $set: { value } }, { upsert: true });
// }


import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { heroSlides as defaultSlides, stats as defaultStats, welcome } from "@/data/content";
import { connectDb, isDbConfigured, reportDbError } from "./db";
import { SettingModel } from "./models";

/**
 * Editable home-page content (Admin → Home page). Stored as documents in the
 * `settings` collection; until something is saved, the original website text
 * is used, so nothing changes on the site by default.
 */

export type HeroSlide = {
  /** "video" slides keep the built-in background video; images can be uploaded. */
  kind: "image" | "video";
  src: string;
  poster?: string;
  eyebrow: string;
  title: string;
  text: string;
};

export type AboutContent = {
  heading: string;
  paragraphs: string[];
  image: string;
  badgeTitle: string;
  badgeText: string;
  materials: string[];
  heatTreatment: string[];
};

export type StatSource = "manual" | "products" | "categories";

export type StatItem = {
  source: StatSource;
  /** Used when source is "manual". */
  value: number;
  prefix: string;
  suffix: string;
  /** May contain {products} and {categories}, replaced with live counts. */
  label: string;
  /** Count up from 0 when scrolled into view (off for years / standards). */
  animate: boolean;
};

export type HomeContent = { hero: HeroSlide[]; about: AboutContent; stats: StatItem[] };

export const DEFAULT_HOME: HomeContent = {
  hero: defaultSlides.map((s) => ({ ...s })),
  about: {
    heading: welcome.heading,
    paragraphs: welcome.paragraphs,
    image: "/images/mob-banner/1.jpg",
    badgeTitle: "20 Years of Excellence",
    badgeText: "Trusted by clients across India and beyond",
    materials: welcome.materials,
    heatTreatment: welcome.heatTreatment,
  },
  stats: defaultStats.map((s, i) => ({
    // "22 product lines across 3 categories" is kept in sync with the catalogue.
    source: i === 1 ? "products" : "manual",
    value: s.value,
    prefix: "prefix" in s ? (s.prefix ?? "") : "",
    suffix: s.suffix ?? "",
    label: i === 1 ? "Product lines across {categories} categories" : s.label,
    animate: !("plain" in s && s.plain),
  })),
};

const KEYS = { hero: "home-hero", about: "home-about", stats: "home-stats" } as const;
type Section = keyof typeof KEYS;

async function readSection<S extends Section>(section: S): Promise<HomeContent[S]> {
  await connectDb();
  const doc = await SettingModel.findById(KEYS[section]).lean<{ value: HomeContent[S] }>();
  return doc?.value ?? DEFAULT_HOME[section];
}

/** Public read (cached per request); uses the updated default hero backgrounds. */
export const getHomeContent = cache(async (): Promise<HomeContent> => {
  await connection();
  if (!isDbConfigured()) return DEFAULT_HOME;
  try {
    const [, about, stats] = await Promise.all([
      readSection("hero"),
      readSection("about"),
      readSection("stats"),
    ]);
    return { hero: DEFAULT_HOME.hero, about, stats };
  } catch (err) {
    reportDbError("home", err);
    return DEFAULT_HOME;
  }
});

/* ---------- Admin ---------- */

export async function getHomeContentAdmin(): Promise<HomeContent> {
  const [, about, stats] = await Promise.all([
    readSection("hero"),
    readSection("about"),
    readSection("stats"),
  ]);
  return { hero: DEFAULT_HOME.hero, about, stats };
}

export async function saveHomeSection<S extends Section>(section: S, value: HomeContent[S]) {
  await connectDb();
  await SettingModel.updateOne({ _id: KEYS[section] }, { $set: { value } }, { upsert: true });
}