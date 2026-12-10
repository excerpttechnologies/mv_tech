import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { machineryDetails, machines } from "@/data/content";
import { connectDb, isDbConfigured, reportDbError } from "./db";
import { SettingModel } from "./models";

/**
 * "Our Machinery" on the home page and the /our-machinery page. Stored in the
 * `settings` collection; defaults are the original website content.
 */

export type MachineryTexts = {
  homeEyebrow: string;
  homeTitle: string;
  homeText: string;
  pageTitle: string;
  pageText: string;
  pageImage: string;
};

export type Machine = {
  name: string;
  /** Optional photo; machines without one show a placeholder. */
  image: string;
  make?: string;
  /** Internal machine code, e.g. MVT/CNC-01. */
  code?: string;
  /** Range / capacity. */
  capacity?: string;
  /** Purpose / remarks. */
  purpose?: string;
};
export type MachineGroup = { group: string; items: string[] };

export type MachineryContent = { texts: MachineryTexts; machines: Machine[]; groups: MachineGroup[] };

export const DEFAULT_MACHINERY: MachineryContent = {
  texts: {
    homeEyebrow: "Our Machinery",
    homeTitle: "Modern machines for precise, repeatable results",
    homeText: "With our vast experience we are offering our products to our clients.",
    pageTitle: "Our Machinery",
    pageText:
      "Special purpose and general purpose CNC turning centers, grinders, lathes and milling machines for precise, repeatable manufacturing.",
    pageImage: "/images/machines/cnc.jpg",
  },
  machines: machines.map((m) => ({ ...m })),
  groups: machineryDetails.map((g) => ({ group: g.group, items: [...g.items] })),
};

const KEYS = { texts: "mach-texts", machines: "mach-machines", groups: "mach-groups" } as const;
export type MachineryKey = keyof typeof KEYS;

async function read<K extends MachineryKey>(key: K): Promise<MachineryContent[K]> {
  await connectDb();
  const doc = await SettingModel.findById(KEYS[key]).lean<{ value: MachineryContent[K] }>();
  return doc?.value ?? DEFAULT_MACHINERY[key];
}

async function readAll(): Promise<MachineryContent> {
  const [texts, list, groups] = await Promise.all([read("texts"), read("machines"), read("groups")]);
  return { texts, machines: list, groups };
}

/** Public read (cached per request); falls back to the original content. */
export const getMachinery = cache(async (): Promise<MachineryContent> => {
  await connection();
  if (!isDbConfigured()) return DEFAULT_MACHINERY;
  try {
    return await readAll();
  } catch (err) {
    reportDbError("machinery", err);
    return DEFAULT_MACHINERY;
  }
});

export const getMachineryAdmin = readAll;

export async function saveMachinery<K extends MachineryKey>(key: K, value: MachineryContent[K]) {
  await connectDb();
  await SettingModel.updateOne({ _id: KEYS[key] }, { $set: { value } }, { upsert: true });
}
