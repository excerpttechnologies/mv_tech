import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { site } from "@/data/site";
import { career } from "@/data/content";
import { connectDb, isDbConfigured, reportDbError } from "./db";
import { SettingModel, type SettingDoc } from "./models";

/** Contact details shown across the site (header, footer, contact page, WhatsApp button). */
export type ContactInfo = {
  phones: { label: string; href: string }[];
  phoneNote: string;
  emails: string[];
  address: { line1: string; line2: string; city: string; full: string };
  mapEmbed: string;
  whatsapp: string;
  careerEmail: string;
};

export type ContactInput = {
  phone1: string;
  phone2: string;
  phoneNote: string;
  emails: string[];
  line1: string;
  line2: string;
  city: string;
  mapEmbed: string;
  whatsapp: string;
  careerEmail: string;
};

const telHref = (label: string) => `tel:${label.replace(/[^\d+]/g, "")}`;

const defaults: ContactInput = {
  phone1: site.phones[0]?.label ?? "",
  phone2: site.phones[1]?.label ?? "",
  phoneNote: site.phoneNote,
  emails: site.emails,
  line1: site.address.line1,
  line2: site.address.line2,
  city: site.address.city,
  mapEmbed: site.mapEmbed,
  whatsapp: "919686687624",
  careerEmail: career.email,
};

function toContactInfo(c: ContactInput): ContactInfo {
  const phones = [c.phone1, c.phone2].filter(Boolean).map((label) => ({ label, href: telHref(label) }));
  return {
    phones,
    phoneNote: c.phoneNote || phones[1]?.label || "",
    emails: c.emails,
    address: {
      line1: c.line1,
      line2: c.line2,
      city: c.city,
      full: [c.line1, c.line2, c.city].filter(Boolean).join(" ").replace(/,\s*$/, ""),
    },
    mapEmbed: c.mapEmbed,
    whatsapp: c.whatsapp.replace(/\D/g, ""),
    careerEmail: c.careerEmail || c.emails[0] || "",
  };
}

async function readContactInput(): Promise<ContactInput> {
  await connectDb();
  const doc = await SettingModel.findById("contact").lean<SettingDoc>();
  return { ...defaults, ...(doc?.value ?? {}) };
}

export const getContactInfo = cache(async (): Promise<ContactInfo> => {
  await connection();
  if (!isDbConfigured()) return toContactInfo(defaults);
  try {
    return toContactInfo(await readContactInput());
  } catch (err) {
    reportDbError("settings", err);
    return toContactInfo(defaults);
  }
});

/* ---------- Admin ---------- */

export const getContactInputAdmin = readContactInput;

export async function saveContactInput(value: ContactInput) {
  await connectDb();
  await SettingModel.updateOne({ _id: "contact" }, { $set: { value } }, { upsert: true });
}
