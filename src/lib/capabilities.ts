import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { manufacturing, research } from "@/data/content";
import { connectDb, isDbConfigured, reportDbError } from "./db";
import { SettingModel } from "./models";

/**
 * "Capabilities" on the home page and the two pages its cards link to
 * (/manufacturing-facilities and /research-development). Stored in the
 * `settings` collection; defaults are the original website content.
 */

export type CapabilityPage = {
  /** Card title on the home page. */
  title: string;
  /** Card text on the home page, also the page banner text. */
  summary: string;
  /** Card image, also the page banner image. */
  image: string;
  /** Banner title on the detail page. */
  pageTitle: string;
  /** Heading beside the paragraphs on the detail page. */
  pageHeading: string;
  paragraphs: string[];
  gallery: string[];
  /** Only shown on the Design & Development page. */
  tools: string[];
};

export type CapabilitiesContent = {
  section: { eyebrow: string; title: string };
  manufacturing: CapabilityPage;
  research: CapabilityPage;
};

export const DEFAULT_CAPABILITIES: CapabilitiesContent = {
  section: { eyebrow: "Capabilities", title: "World class facilities and a forward-looking R&D team" },
  manufacturing: {
    title: manufacturing.heading,
    summary: manufacturing.summary,
    image: manufacturing.image,
    pageTitle: "Manufacturing Facilities",
    pageHeading: "Built for precision at scale",
    paragraphs: manufacturing.paragraphs,
    gallery: manufacturing.gallery,
    tools: [],
  },
  research: {
    title: research.heading,
    summary: research.summary,
    image: research.image,
    pageTitle: "Design & Development",
    pageHeading: "From design to validation, end-to-end",
    paragraphs: research.paragraphs,
    gallery: research.gallery,
    tools: research.tools,
  },
};

const KEYS = { section: "cap-section", manufacturing: "cap-manufacturing", research: "cap-research" } as const;
export type CapabilityKey = keyof typeof KEYS;

async function read<K extends CapabilityKey>(key: K): Promise<CapabilitiesContent[K]> {
  await connectDb();
  const doc = await SettingModel.findById(KEYS[key]).lean<{ value: CapabilitiesContent[K] }>();
  return doc?.value ?? DEFAULT_CAPABILITIES[key];
}

async function readAll(): Promise<CapabilitiesContent> {
  const [section, m, r] = await Promise.all([read("section"), read("manufacturing"), read("research")]);
  return { section, manufacturing: m, research: r };
}

/** Public read (cached per request); falls back to the original content. */
export const getCapabilities = cache(async (): Promise<CapabilitiesContent> => {
  await connection();
  if (!isDbConfigured()) return DEFAULT_CAPABILITIES;
  try {
    return await readAll();
  } catch (err) {
    reportDbError("capabilities", err);
    return DEFAULT_CAPABILITIES;
  }
});

export const getCapabilitiesAdmin = readAll;

export async function saveCapability<K extends CapabilityKey>(key: K, value: CapabilitiesContent[K]) {
  await connectDb();
  await SettingModel.updateOne({ _id: KEYS[key] }, { $set: { value } }, { upsert: true });
}
