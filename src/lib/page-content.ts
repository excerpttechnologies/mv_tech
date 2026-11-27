import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import {
  career,
  certificates,
  clients,
  industries,
  industryIntro,
  coreValues,
  csr,
  futureExpansion,
  mission,
  qualityPolicy,
  vision,
  welcome,
} from "@/data/content";
import { connectDb, isDbConfigured, reportDbError } from "./db";
import { SettingModel } from "./models";
import type { PageName } from "./page-schema";

/**
 * Editable content of the About Us, Career and Social Responsibility pages,
 * and the Certifications part of the home page. Each section is one
 * document in the `settings` collection (e.g. `about-hero`); defaults are the
 * original website content. Field layout lives in ./page-schema.
 */

export type Banner = { eyebrow: string; title: string; text: string; image: string };
export type IconItem = { icon: string; text: string };
export type DatedItem = { text: string; when: string };

export type AboutPageContent = {
  hero: Banner;
  intro: { eyebrow: string; heading: string; paragraphs: string[]; image: string };
  vision: { eyebrow: string; title: string; items: IconItem[] };
  mission: { eyebrow: string; title: string; items: IconItem[] };
  quality: { eyebrow: string; heading: string; text: string; image: string };
  expansion: { eyebrow: string; heading: string; items: DatedItem[] };
  values: { eyebrow: string; heading: string; items: string[] };
};

export type CareerPageContent = {
  hero: Banner;
  life: { eyebrow: string; heading: string; paragraphs: string[]; perks: string[] };
  apply: { eyebrow: string; heading: string; text: string; image: string };
  openings: { eyebrow: string; title: string; text: string };
};

export type CsrCard = { title: string; text: string; image: string; pageEyebrow: string; pageTitle: string };

export type CsrContent = {
  section: { eyebrow: string; title: string; text: string };
  women: CsrCard;
  environment: CsrCard;
  story: { heading: string; paragraphs: string[] };
  commitments: { eyebrow: string; title: string; groups: { title: string; items: string[] }[] };
};

export type HomeExtras = {
  certs: { eyebrow: string; title: string; text: string; badges: IconItem[]; certificates: IconItem[] };
};

export type IndustryContent = {
  hero: Banner;
  sectors: { eyebrow: string; title: string; items: IconItem[] };
  clients: { eyebrow: string; title: string; stripTitle: string; items: IconItem[] };
};

type PageContent = {
  about: AboutPageContent;
  career: CareerPageContent;
  csr: CsrContent;
  industry: IndustryContent;
  home: HomeExtras;
};

const [womenCard, envCard] = csr.cards;

export const DEFAULT_PAGES: PageContent = {
  about: {
    hero: {
      eyebrow: "About Us",
      title: "Welcome to M.V.TECHNICS",
      text: "Engineering expertise, in-house heat treatment and a customer-centric approach: the foundation of two decades of trusted manufacturing.",
      image: "/images/facilities/12.jpg",
    },
    intro: { eyebrow: "Who we are", heading: welcome.heading, paragraphs: [...welcome.paragraphs], image: "/images/facilities/20.jpg" },
    vision: { eyebrow: "Our Vision", title: "Where we are headed", items: vision.map((v) => ({ ...v })) },
    mission: { eyebrow: "Our Mission", title: "How we get there", items: mission.map((m) => ({ ...m })) },
    quality: {
      eyebrow: "Our Quality Policy",
      heading: "Customer satisfaction through continual improvement",
      text: qualityPolicy,
      image: "/images/icons/quality.png",
    },
    expansion: {
      eyebrow: "Future Expansion",
      heading: "Investing in what comes next",
      items: futureExpansion.map((f) => ({ text: f.text, when: f.when ?? "" })),
    },
    values: { eyebrow: "Core Values / Ideologies", heading: "What we stand for", items: [...coreValues] },
  },
  career: {
    hero: {
      eyebrow: "Join our team",
      title: career.heading,
      text: "The right environment and the right opportunities allow deserving people to deliver outstanding results.",
      image: "/images/facilities/30.jpg",
    },
    life: {
      eyebrow: "Life at M.V.TECHNICS",
      heading: "Grow with a team that values ideas",
      paragraphs: [...career.paragraphs],
      perks: [...career.perks],
    },
    apply: {
      eyebrow: "Apply now",
      heading: "Are you ready to be part of M.V.TECHNICS?",
      text: "You can send us your resume through the following e-mail id:",
      image: "/images/facilities/16.jpg",
    },
    openings: {
      eyebrow: "Current openings",
      title: "Find your role at M.V.TECHNICS",
      text: "Browse our open positions and apply online with your CV.",
    },
  },
  csr: {
    section: { eyebrow: "Social Responsibility", title: csr.heading, text: csr.summary },
    women: { title: womenCard.title, text: womenCard.text, image: womenCard.image, pageEyebrow: "Social Responsibility", pageTitle: "Women Empowerment" },
    environment: {
      title: envCard.title,
      text: envCard.text,
      image: envCard.image,
      pageEyebrow: "Environment Sustainability",
      pageTitle: "Social Responsibility",
    },
    story: { heading: "Contributing to society since our inception", paragraphs: [...csr.paragraphs] },
    commitments: {
      eyebrow: "Our Commitment",
      title: "Three areas of focus",
      groups: csr.commitments.map((c) => ({ title: c.title, items: [...c.items] })),
    },
  },
  industry: {
    hero: {
      eyebrow: "What we offer",
      title: "Our Industries & Clients",
      text: industryIntro,
      image: "/images/content/oil-gas.jpg",
    },
    sectors: {
      eyebrow: "Sectors we serve",
      title: "Reliable flow control equipment, wherever it is needed",
      items: industries.map((i) => ({ icon: i.image, text: i.name })),
    },
    clients: {
      eyebrow: "Our Clients",
      title: "Partners we are proud to serve",
      stripTitle: "Trusted by leading organisations",
      items: clients.map((c) => ({ icon: c.image, text: c.name })),
    },
  },
  home: {
    certs: {
      eyebrow: "Certifications",
      title: "Quality you can verify",
      text: "We are an ISO 9001 : 2015 certified organisation. Our quality management system is audited and registered with an IAF-recognised certification body.",
      badges: [
        { icon: "/images/iaf.png", text: "IAF" },
        { icon: "/images/20th-anniversery.png", text: "20th Anniversary" },
      ],
      certificates: certificates.map((c) => ({ icon: c.image, text: c.name })),
    },
  },
};

async function readPage<P extends PageName>(page: P): Promise<PageContent[P]> {
  await connectDb();
  const defaults = DEFAULT_PAGES[page] as Record<string, object>;
  const ids = Object.keys(defaults).map((k) => `${page}-${k}`);
  const docs = await SettingModel.find({ _id: { $in: ids } }).lean<{ _id: string; value: unknown }[]>();
  const out: Record<string, object> = { ...defaults };
  for (const d of docs) {
    const key = d._id.slice(page.length + 1);
    // Merge over the defaults so a field added later always has a value.
    if (d.value && typeof d.value === "object") out[key] = { ...defaults[key], ...d.value };
  }
  return out as PageContent[P];
}

function publicReader<P extends PageName>(page: P) {
  return cache(async (): Promise<PageContent[P]> => {
    await connection();
    if (!isDbConfigured()) return DEFAULT_PAGES[page];
    try {
      return await readPage(page);
    } catch (err) {
      reportDbError(`${page} page`, err);
      return DEFAULT_PAGES[page];
    }
  });
}

/** Public reads (cached per request); fall back to the original content. */
export const getAboutPage = publicReader("about");
export const getCareerPage = publicReader("career");
export const getCsrContent = publicReader("csr");
export const getHomeExtras = publicReader("home");
export const getIndustryPage = publicReader("industry");

export const getPageContentAdmin = readPage;

export async function savePageContent(page: PageName, section: string, value: Record<string, unknown>) {
  await connectDb();
  await SettingModel.updateOne({ _id: `${page}-${section}` }, { $set: { value } }, { upsert: true });
}
