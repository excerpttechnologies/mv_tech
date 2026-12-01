"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  checkCredentials,
  endSession,
  requireAdmin,
  startSession,
} from "@/lib/auth";
import { clientIp, rateLimit, resetRateLimit } from "@/lib/rate-limit";
import {
  CategoryError,
  categoryExists,
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/lib/categories";
import type { Category } from "@/data/products";
import {
  createProduct,
  deleteProduct,
  setProductVisible,
  slugTaken,
  updateProduct,
  type ProductInput,
} from "@/lib/products";
import {
  createJob,
  deleteApplication,
  deleteJob,
  getJobById,
  setApplicationStatus,
  updateJob,
  type JobInput,
} from "@/lib/careers";
import {
  addEnquiryReply,
  deleteEnquiry,
  getEnquiry,
  setEnquiryRead,
} from "@/lib/enquiries";
import {
  enquiryReply,
  isMailConfigured,
  sendMail,
} from "@/lib/mail";
import {
  getContactInfo,
  saveContactInput,
  savePublicSectionSettings,
  getPublicSectionSettingsAdmin,
  type ContactInput,
} from "@/lib/settings";
import { deleteFile, mediaIdFromUrl, mediaKind } from "@/lib/media";
import {
  DEFAULT_HOME,
  getHomeContentAdmin,
  saveHomeSection,
  type AboutContent,
  type HeroSlide,
  type StatItem,
  type StatSource,
} from "@/lib/home";
import {
  getCapabilitiesAdmin,
  saveCapability,
  type CapabilityPage,
} from "@/lib/capabilities";
import {
  getMachineryAdmin,
  saveMachinery,
  type Machine,
  type MachineGroup,
  type MachineryTexts,
} from "@/lib/machinery";
import {
  getPageContentAdmin,
  savePageContent,
} from "@/lib/page-content";
import {
  PAGE_SCHEMAS,
  type PageName,
  type SectionSchema,
} from "@/lib/page-schema";

export type FormState = {
  error?: string;
  fields?: Record<string, string>;
} | undefined;

const str = (fd: FormData, key: string, max = 200) => {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};

const lines = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

const paragraphs = (text: string) =>
  text
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter(Boolean);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The public site shows database content everywhere, so refresh it all. */
const refreshSite = () => {
  revalidatePath("/", "layout");
  revalidatePath("/admin/home");
};

/** Enable or disable the public Innovation section. */

/** Enable or disable the public Innovation section. */
export async function setInnovationEnabled(enabled: boolean) {
  await requireAdmin();

  if (typeof enabled !== "boolean") {
    throw new Error("Invalid Innovation visibility setting.");
  }

  const currentSettings = await getPublicSectionSettingsAdmin();

  await savePublicSectionSettings({
    ...currentSettings,
    innovationEnabled: enabled,
  });

  refreshSite();
}

/* ---------------- Auth ---------------- */

export async function login(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const email = str(fd, "email");
  const password =
    typeof fd.get("password") === "string"
      ? (fd.get("password") as string)
      : "";
  const ip = clientIp(await headers());

  // Five failed attempts per 15 minutes; a successful login clears the counter.
  const limit = rateLimit(`login:${ip}`, 5, 15 * 60 * 1000);

  if (!limit.ok) {
    return {
      error: `Too many login attempts. Try again in ${Math.ceil(limit.retryAfter / 60)} minute(s).`,
      fields: { email },
    };
  }

  if (!email || !password) {
    return {
      error: "Please enter your email and password.",
      fields: { email },
    };
  }

  let valid = false;

  try {
    valid = checkCredentials(email, password);
  } catch (err) {
    console.error("[auth]", err);
    return {
      error: "Admin login is not configured. Check ADMIN_EMAIL / ADMIN_PASSWORD in .env.",
      fields: { email },
    };
  }

  if (!valid) {
    return {
      error: "Invalid email or password.",
      fields: { email },
    };
  }

  resetRateLimit(`login:${ip}`);
  await startSession(email);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/* ---------------- Products ---------------- */

const slugify = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** Only our own static images or images uploaded through the admin panel. */
const VALID_IMAGE =
  /^\/(images\/[\w\-./]+\.(jpe?g|png|webp|gif|avif)|api\/media\/[a-f0-9]{24})$/i;

async function parseProduct(fd: FormData, id?: string) {
  const fields = {
    name: str(fd, "name", 120),
    slug: str(fd, "slug", 80),
    category: str(fd, "category", 100),
    image: str(fd, "image", 300),
    description: str(fd, "description", 6000),
    benefits: str(fd, "benefits", 2000),
  };

  const fail = (error: string) => ({ error, fields }) as const;

  if (!fields.name) return fail("Product name is required.");

  const slug = slugify(fields.slug || fields.name);

  if (!slug) {
    return fail("Please enter a valid URL slug (letters and numbers).");
  }

  if (!fields.category || !(await categoryExists(fields.category))) {
    return fail("Please choose a category.");
  }

  if (!fields.image) return fail("Please upload a product image.");

  if (!VALID_IMAGE.test(fields.image) || fields.image.includes("..")) {
    return fail("Invalid image. Please upload it again.");
  }

  const description = paragraphs(fields.description);

  if (description.length === 0) {
    return fail("Please add a product description.");
  }

  if (await slugTaken(slug, id)) {
    return fail(`Another product already uses the URL "/products/${slug}".`);
  }

  const input: ProductInput = {
    name: fields.name,
    slug,
    category: fields.category,
    image: fields.image,
    description,
    benefits: lines(fields.benefits).slice(0, 20),
  };

  return { input } as const;
}

export async function saveProduct(
  id: string | null,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = await parseProduct(fd, id ?? undefined);

  if ("error" in parsed) {
    return { error: parsed.error, fields: parsed.fields };
  }

  try {
    if (id) {
      const prev = await updateProduct(id, parsed.input);

      if (!prev) {
        return { error: "This product no longer exists." };
      }

      if (prev.image !== parsed.input.image) {
        await deleteFile(mediaIdFromUrl(prev.image));
      }
    } else {
      await createProduct(parsed.input);
    }
  } catch (err) {
    console.error("[admin] save product", err);
    return {
      error: "Could not save the product. Please try again.",
    };
  }

  refreshSite();
  redirect("/admin/products?saved=1");
}

export async function removeProduct(id: string) {
  await requireAdmin();

  const prev = await deleteProduct(id);

  if (prev) {
    await deleteFile(mediaIdFromUrl(prev.image));
  }

  refreshSite();
}

/** Show or hide a product on the public website (menus, pages, home page, sitemap). */
export async function toggleProductVisible(id: string, visible: boolean) {
  await requireAdmin();
  await setProductVisible(id, visible);
  refreshSite();
}

/* ---------------- Categories ---------------- */

export type CategoryResult =
  | { ok: true; category: Category }
  | { ok: false; error: string };

export async function addCategory(fd: FormData): Promise<CategoryResult> {
  await requireAdmin();

  const title = str(fd, "title", 80);
  const blurb = str(fd, "blurb", 300);

  try {
    const category = await createCategory({ title, blurb });
    refreshSite();
    return { ok: true, category };
  } catch (err) {
    if (err instanceof CategoryError) {
      return { ok: false, error: err.message };
    }

    console.error("[admin] add category", err);

    return {
      ok: false,
      error: "Could not add the category. Please try again.",
    };
  }
}

export async function editCategory(
  slug: string,
  fd: FormData,
): Promise<CategoryResult> {
  await requireAdmin();

  try {
    const category = await updateCategory(slug, {
      title: str(fd, "title", 80),
      blurb: str(fd, "blurb", 300),
    });

    refreshSite();
    return { ok: true, category };
  } catch (err) {
    if (err instanceof CategoryError) {
      return { ok: false, error: err.message };
    }

    console.error("[admin] edit category", err);

    return {
      ok: false,
      error: "Could not save the category. Please try again.",
    };
  }
}

/** Deletes a category; its products (if any) are moved to `moveTo` first. */
export async function removeCategory(
  slug: string,
  moveTo?: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin();

  try {
    await deleteCategory(slug, moveTo || undefined);
    refreshSite();
    return { ok: true };
  } catch (err) {
    if (err instanceof CategoryError) {
      return { ok: false, error: err.message };
    }

    console.error("[admin] delete category", err);

    return {
      ok: false,
      error: "Could not delete the category. Please try again.",
    };
  }
}

/* ---------------- Careers ---------------- */

export async function saveJob(
  id: string | null,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  await requireAdmin();

  const fields = {
    title: str(fd, "title", 120),
    department: str(fd, "department", 80),
    location: str(fd, "location", 120),
    type: str(fd, "type", 40),
    experience: str(fd, "experience", 80),
    description: str(fd, "description", 6000),
    requirements: str(fd, "requirements", 4000),
    active: fd.get("active") === "on" ? "on" : "",
  };

  if (!fields.title) {
    return { error: "Job title is required.", fields };
  }

  if (!fields.description) {
    return { error: "Please add a job description.", fields };
  }

  const input: JobInput = {
    title: fields.title,
    department: fields.department,
    location: fields.location,
    type: fields.type,
    experience: fields.experience,
    description: fields.description,
    requirements: lines(fields.requirements).slice(0, 30),
    active: fields.active === "on",
  };

  try {
    if (id) {
      if (!(await getJobById(id))) {
        return { error: "This job no longer exists." };
      }

      await updateJob(id, input);
    } else {
      await createJob(input);
    }
  } catch (err) {
    console.error("[admin] save job", err);
    return {
      error: "Could not save the job. Please try again.",
      fields,
    };
  }

  refreshSite();
  redirect("/admin/careers?saved=1");
}

export async function toggleJobActive(id: string, active: boolean) {
  await requireAdmin();
  await updateJob(id, { active });
  refreshSite();
}

export async function removeJob(id: string) {
  await requireAdmin();
  await deleteJob(id);
  refreshSite();
}

export async function markApplication(
  id: string,
  status: "new" | "reviewed",
) {
  await requireAdmin();
  await setApplicationStatus(id, status);
  revalidatePath("/admin", "layout");
}

export async function removeApplication(id: string) {
  await requireAdmin();
  await deleteApplication(id);
  revalidatePath("/admin", "layout");
}

/* ---------------- Enquiries ---------------- */

export async function markEnquiry(id: string, read: boolean) {
  await requireAdmin();
  await setEnquiryRead(id, read);
  revalidatePath("/admin", "layout");
}

export type ReplyState = {
  error?: string;
  ok?: boolean;
  draft?: string;
} | undefined;

/** Emails a reply to the customer and records it under the enquiry. */
export async function replyToEnquiry(
  id: string,
  _prev: ReplyState,
  fd: FormData,
): Promise<ReplyState> {
  const admin = await requireAdmin();
  const message = str(fd, "message", 5000);

  if (!message) {
    return { error: "Please write a reply first." };
  }

  if (!isMailConfigured()) {
    return {
      error: "Email is not set up yet. Add the SMTP settings to .env and restart the server.",
      draft: message,
    };
  }

  const enquiry = await getEnquiry(id);

  if (!enquiry) {
    return { error: "This enquiry no longer exists." };
  }

  try {
    const contact = await getContactInfo();

    await sendMail({
      to: enquiry.email,
      replyTo: contact.emails[0],
      ...enquiryReply(enquiry, message),
    });
  } catch (err) {
    console.error("[admin] reply email failed", err);

    return {
      error: "The email could not be sent. Check the SMTP settings in .env.",
      draft: message,
    };
  }

  await addEnquiryReply(id, message, admin);
  revalidatePath("/admin", "layout");

  return { ok: true };
}

export async function removeEnquiry(id: string) {
  await requireAdmin();
  await deleteEnquiry(id);
  revalidatePath("/admin", "layout");
}

/* ---------------- Settings ---------------- */

export async function saveSettings(
  _prev: FormState,
  fd: FormData,
): Promise<FormState & { ok?: boolean }> {
  await requireAdmin();

  const fields = {
    phone1: str(fd, "phone1", 40),
    phone2: str(fd, "phone2", 40),
    phoneNote: str(fd, "phoneNote", 120),
    emails: str(fd, "emails", 600),
    line1: str(fd, "line1", 160),
    line2: str(fd, "line2", 160),
    city: str(fd, "city", 120),
    mapEmbed: str(fd, "mapEmbed", 1500),
    whatsapp: str(fd, "whatsapp", 20),
    careerEmail: str(fd, "careerEmail", 200),
  };

  const fail = (error: string) => ({ error, fields });

  const emails = lines(fields.emails.replace(/,/g, "\n"));
  const phoneOk = (p: string) => !p || /^[+\d][\d\s-]{5,}$/.test(p);

  if (!fields.phone1) {
    return fail("The main phone number is required.");
  }

  if (!phoneOk(fields.phone1) || !phoneOk(fields.phone2)) {
    return fail("Phone numbers may only contain digits, spaces, + and -.");
  }

  if (emails.length === 0) {
    return fail("Add at least one email address.");
  }

  const badEmail = emails.find((e) => !EMAIL.test(e));

  if (badEmail) {
    return fail(`"${badEmail}" is not a valid email address.`);
  }

  if (fields.careerEmail && !EMAIL.test(fields.careerEmail)) {
    return fail("The career email is not valid.");
  }

  if (!fields.line1 || !fields.city) {
    return fail("Address line 1 and city are required.");
  }

  if (
    fields.mapEmbed &&
    !/^https:\/\/www\.google\.com\/maps\/embed\?/.test(fields.mapEmbed)
  ) {
    return fail(
      "The map must be a Google Maps embed link (starting with https://www.google.com/maps/embed?).",
    );
  }

  const whatsapp = fields.whatsapp.replace(/\D/g, "");

  if (whatsapp && (whatsapp.length < 8 || whatsapp.length > 15)) {
    return fail(
      "WhatsApp number must include the country code, e.g. 919686687624.",
    );
  }

  const value: ContactInput = {
    phone1: fields.phone1,
    phone2: fields.phone2,
    phoneNote: fields.phoneNote,
    emails,
    line1: fields.line1,
    line2: fields.line2,
    city: fields.city,
    mapEmbed: fields.mapEmbed,
    whatsapp,
    careerEmail: fields.careerEmail,
  };

  try {
    await saveContactInput(value);
  } catch (err) {
    console.error("[admin] save settings", err);
    return fail("Could not save the settings. Please try again.");
  }

  refreshSite();
  return { ok: true, fields };
}

/* ---------------- Home page content ---------------- */

type SaveResult =
  | { ok: true }
  | { ok: false; error: string };

const text = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

const textList = (v: unknown, maxItems: number, maxLen: number) =>
  (Array.isArray(v) ? v : [])
    .map((x) => text(x, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);

const isImage = (v: string) => VALID_IMAGE.test(v) && !v.includes("..");

const mediaIds = (v: unknown) =>
  new Set(
    JSON.stringify(v ?? null).match(
      /(?<=\/api\/media\/)[a-f0-9]{24}/g,
    ) ?? [],
  );

/**
 * Saves, then deletes uploaded files the previous value used and the new one
 * no longer does (a replaced image or video), so storage does not fill up with
 * orphans. Each upload belongs to exactly one place, so this is safe.
 */
async function saveAndPrune(
  previous: () => Promise<unknown>,
  next: unknown,
  save: () => Promise<void>,
) {
  const before = await previous();
  await save();

  try {
    const keep = mediaIds(next);

    for (const id of mediaIds(before)) {
      if (!keep.has(id)) {
        await deleteFile(id);
      }
    }
  } catch (err) {
    console.error("[admin] cleanup of replaced uploads", err);
  }
}

/** Like isImage, but also checks that an uploaded file really is an image (not a video). */
const isImageFile = async (v: string) => {
  if (!isImage(v)) return false;

  const id = mediaIdFromUrl(v);

  return id === null || (await mediaKind(id)) === "image";
};

/** Like `text` but keeps spaces: a prefix such as "ISO " needs its trailing space. */
const affix = (v: unknown, max: number) =>
  typeof v === "string"
    ? v.replace(/[\r\n\t]/g, "").slice(0, max)
    : "";

/** Hero slider. Video slides use the built-in video or an uploaded MP4/WebM. */
export async function saveHeroSlides(input: unknown): Promise<SaveResult> {
  await requireAdmin();

  const builtInVideos = new Set(
    DEFAULT_HOME.hero
      .filter((s) => s.kind === "video")
      .map((s) => s.src),
  );

  const raw = Array.isArray(input) ? input.slice(0, 6) : [];

  if (raw.length === 0) {
    return { ok: false, error: "Keep at least one slide." };
  }

  const slides: HeroSlide[] = [];

  for (const [i, r] of raw.entries()) {
    const s = (r ?? {}) as Record<string, unknown>;
    const n = i + 1;
    const title = text(s.title, 120);

    if (!title) {
      return {
        ok: false,
        error: `Slide ${n}: please enter a title.`,
      };
    }

    const base = {
      eyebrow: text(s.eyebrow, 60),
      title,
      text: text(s.text, 400),
    };

    if (s.kind === "video") {
      const src = text(s.src, 200);
      const poster = text(s.poster, 300);

      if (!src) {
        return {
          ok: false,
          error: `Slide ${n}: please upload a background video.`,
        };
      }

      const uploaded = mediaIdFromUrl(src);

      const validVideo =
        builtInVideos.has(src) ||
        (uploaded !== null && (await mediaKind(uploaded)) === "video");

      if (!validVideo) {
        return {
          ok: false,
          error: `Slide ${n}: the video is invalid. Please upload it again.`,
        };
      }

      if (poster && !(await isImageFile(poster))) {
        return {
          ok: false,
          error: `Slide ${n}: the cover image is invalid. Please upload it again.`,
        };
      }

      slides.push({
        kind: "video",
        src,
        poster: poster || undefined,
        ...base,
      });
    } else {
      const src = text(s.src, 300);

      if (!(await isImageFile(src))) {
        return {
          ok: false,
          error: `Slide ${n}: please upload a background image.`,
        };
      }

      slides.push({
        kind: "image",
        src,
        ...base,
      });
    }
  }

  try {
    await saveAndPrune(
      async () => (await getHomeContentAdmin()).hero,
      slides,
      () => saveHomeSection("hero", slides),
    );
  } catch (err) {
    console.error("[admin] save hero", err);
    return {
      ok: false,
      error: "Could not save the slides. Please try again.",
    };
  }

  refreshSite();
  return { ok: true };
}

export async function saveAbout(input: unknown): Promise<SaveResult> {
  await requireAdmin();

  const s = (input ?? {}) as Record<string, unknown>;

  const about: AboutContent = {
    heading: text(s.heading, 120),
    paragraphs: textList(s.paragraphs, 6, 1200),
    image: text(s.image, 300),
    badgeTitle: text(s.badgeTitle, 60),
    badgeText: text(s.badgeText, 120),
    materials: textList(s.materials, 20, 40),
    heatTreatment: textList(s.heatTreatment, 20, 40),
  };

  if (!about.heading) {
    return { ok: false, error: "Please enter a heading." };
  }

  if (about.paragraphs.length === 0) {
    return { ok: false, error: "Please add at least one paragraph." };
  }

  if (!isImage(about.image)) {
    return { ok: false, error: "Please upload a photo." };
  }

  try {
    await saveAndPrune(
      async () => (await getHomeContentAdmin()).about,
      about,
      () => saveHomeSection("about", about),
    );
  } catch (err) {
    console.error("[admin] save about", err);
    return {
      ok: false,
      error: "Could not save. Please try again.",
    };
  }

  refreshSite();
  return { ok: true };
}

export async function saveStats(input: unknown): Promise<SaveResult> {
  await requireAdmin();

  const raw = Array.isArray(input) ? input.slice(0, 6) : [];

  if (raw.length === 0) {
    return { ok: false, error: "Keep at least one number." };
  }

  const stats: StatItem[] = [];

  for (const [i, r] of raw.entries()) {
    const s = (r ?? {}) as Record<string, unknown>;

    const source: StatSource =
      s.source === "products" || s.source === "categories"
        ? s.source
        : "manual";

    const value = Number(s.value);
    const label = text(s.label, 80);

    if (!label) {
      return {
        ok: false,
        error: `Number ${i + 1}: please enter a label.`,
      };
    }

    if (
      source === "manual" &&
      (!Number.isFinite(value) || value < 0 || value > 9_999_999)
    ) {
      return {
        ok: false,
        error: `Number ${i + 1}: please enter a number between 0 and 9,999,999.`,
      };
    }

    stats.push({
      source,
      value: source === "manual" ? Math.round(value) : 0,
      prefix: affix(s.prefix, 12),
      suffix: affix(s.suffix, 12),
      label,
      animate: s.animate === true,
    });
  }

  try {
    await saveHomeSection("stats", stats);
  } catch (err) {
    console.error("[admin] save stats", err);
    return {
      ok: false,
      error: "Could not save. Please try again.",
    };
  }

  refreshSite();
  return { ok: true };
}

/* ---------------- Capabilities (home section + detail pages) ---------------- */

export async function saveCapabilitiesSection(
  input: unknown,
): Promise<SaveResult> {
  await requireAdmin();

  const s = (input ?? {}) as Record<string, unknown>;

  const value = {
    eyebrow: text(s.eyebrow, 40),
    title: text(s.title, 140),
  };

  if (!value.title) {
    return { ok: false, error: "Please enter a title." };
  }

  try {
    await saveAndPrune(
      async () => (await getCapabilitiesAdmin()).section,
      value,
      () => saveCapability("section", value),
    );
  } catch (err) {
    console.error("[admin] save capabilities section", err);
    return {
      ok: false,
      error: "Could not save. Please try again.",
    };
  }

  refreshSite();
  return { ok: true };
}

export async function saveCapabilityPage(
  key: "manufacturing" | "research",
  input: unknown,
): Promise<SaveResult> {
  await requireAdmin();

  if (key !== "manufacturing" && key !== "research") {
    return { ok: false, error: "Unknown page." };
  }

  const s = (input ?? {}) as Record<string, unknown>;

  const gallery = (Array.isArray(s.gallery) ? s.gallery : [])
    .map((g) => text(g, 300))
    .filter(Boolean)
    .slice(0, 80);

  const page: CapabilityPage = {
    title: text(s.title, 80),
    summary: text(s.summary, 500),
    image: text(s.image, 300),
    pageTitle: text(s.pageTitle, 80),
    pageHeading: text(s.pageHeading, 120),
    paragraphs: textList(s.paragraphs, 10, 2000),
    gallery,
    tools: key === "research" ? textList(s.tools, 15, 40) : [],
  };

  if (!page.title || !page.pageTitle) {
    return {
      ok: false,
      error: "Please enter the card title and the page title.",
    };
  }

  if (!page.summary) {
    return { ok: false, error: "Please enter the summary text." };
  }

  if (!isImage(page.image)) {
    return { ok: false, error: "Please upload a main image." };
  }

  if (page.paragraphs.length === 0) {
    return {
      ok: false,
      error: "Please add at least one paragraph for the page.",
    };
  }

  if (gallery.some((g) => !isImage(g))) {
    return {
      ok: false,
      error: "One of the gallery images is invalid. Please upload it again.",
    };
  }

  try {
    await saveAndPrune(
      async () => (await getCapabilitiesAdmin())[key],
      page,
      () => saveCapability(key, page),
    );
  } catch (err) {
    console.error("[admin] save capability page", err);
    return {
      ok: false,
      error: "Could not save. Please try again.",
    };
  }

  refreshSite();
  return { ok: true };
}

/* ---------------- Our Machinery ---------------- */

export async function saveMachineryTexts(
  input: unknown,
): Promise<SaveResult> {
  await requireAdmin();

  const s = (input ?? {}) as Record<string, unknown>;

  const texts: MachineryTexts = {
    homeEyebrow: text(s.homeEyebrow, 40),
    homeTitle: text(s.homeTitle, 140),
    homeText: text(s.homeText, 400),
    pageTitle: text(s.pageTitle, 80),
    pageText: text(s.pageText, 500),
    pageImage: text(s.pageImage, 300),
  };

  if (!texts.homeTitle || !texts.pageTitle) {
    return {
      ok: false,
      error: "Please enter the home title and the page title.",
    };
  }

  if (!isImage(texts.pageImage)) {
    return {
      ok: false,
      error: "Please upload a banner image for the page.",
    };
  }

  try {
    await saveAndPrune(
      async () => (await getMachineryAdmin()).texts,
      texts,
      () => saveMachinery("texts", texts),
    );
  } catch (err) {
    console.error("[admin] save machinery texts", err);
    return {
      ok: false,
      error: "Could not save. Please try again.",
    };
  }

  refreshSite();
  return { ok: true };
}

export async function saveMachines(input: unknown): Promise<SaveResult> {
  await requireAdmin();

  const raw = Array.isArray(input) ? input.slice(0, 30) : [];

  if (raw.length === 0) {
    return { ok: false, error: "Keep at least one machine." };
  }

  const list: Machine[] = [];

  for (const [i, r] of raw.entries()) {
    const s = (r ?? {}) as Record<string, unknown>;
    const name = text(s.name, 80);
    const image = text(s.image, 300);

    if (!name) {
      return {
        ok: false,
        error: `Machine ${i + 1}: please enter a name.`,
      };
    }

    if (!isImage(image)) {
      return {
        ok: false,
        error: `Machine ${i + 1}: please upload a photo.`,
      };
    }

    list.push({ name, image });
  }

  try {
    await saveAndPrune(
      async () => (await getMachineryAdmin()).machines,
      list,
      () => saveMachinery("machines", list),
    );
  } catch (err) {
    console.error("[admin] save machines", err);
    return {
      ok: false,
      error: "Could not save. Please try again.",
    };
  }

  refreshSite();
  return { ok: true };
}

export async function saveMachineGroups(
  input: unknown,
): Promise<SaveResult> {
  await requireAdmin();

  const raw = Array.isArray(input) ? input.slice(0, 20) : [];
  const groups: MachineGroup[] = [];

  for (const [i, r] of raw.entries()) {
    const s = (r ?? {}) as Record<string, unknown>;
    const group = text(s.group, 60);
    const items = textList(s.items, 40, 120);

    if (!group && items.length === 0) continue;

    if (!group) {
      return {
        ok: false,
        error: `Group ${i + 1}: please enter a group name.`,
      };
    }

    if (items.length === 0) {
      return {
        ok: false,
        error: `Group "${group}": please add at least one machine.`,
      };
    }

    groups.push({ group, items });
  }

  try {
    await saveMachinery("groups", groups);
  } catch (err) {
    console.error("[admin] save machine groups", err);
    return {
      ok: false,
      error: "Could not save. Please try again.",
    };
  }

  refreshSite();
  return { ok: true };
}

/* ---------------- About Us & Career pages ---------------- */

/** Saves one section of an editable page (About Us, Career, CSR, home extras), validated against its schema. */
export async function savePageSection(
  page: unknown,
  section: unknown,
  input: unknown,
): Promise<SaveResult> {
  await requireAdmin();

  if (
    typeof page !== "string" ||
    !Object.hasOwn(PAGE_SCHEMAS, page)
  ) {
    return { ok: false, error: "Unknown page." };
  }

  const pageName = page as PageName;
  const schemas: Record<string, SectionSchema> = PAGE_SCHEMAS[pageName];

  if (
    typeof section !== "string" ||
    !Object.hasOwn(schemas, section)
  ) {
    return { ok: false, error: "Unknown section." };
  }

  const s = (input ?? {}) as Record<string, unknown>;
  const value: Record<string, unknown> = {};

  for (const f of schemas[section].fields) {
    const raw = s[f.key];
    const items = Array.isArray(raw)
      ? raw.slice(0, f.maxItems ?? 20)
      : [];

    const noun = (f.noun ?? "card").replace(/^./, (c) => c.toUpperCase());

    switch (f.kind) {
      case "text":
      case "textarea": {
        const v = text(raw, f.max);

        if (f.required && !v) {
          return {
            ok: false,
            error: `Please enter the ${f.label.toLowerCase()}.`,
          };
        }

        value[f.key] = v;
        break;
      }

      case "image": {
        const v = text(raw, f.max);

        if ((f.required || v) && !(await isImageFile(v))) {
          return {
            ok: false,
            error: `Please upload the ${f.label.toLowerCase()}.`,
          };
        }

        value[f.key] = v;
        break;
      }

      case "paragraphs":
      case "lines": {
        const v = textList(raw, f.maxItems ?? 20, f.max);

        if (f.required && v.length === 0) {
          return {
            ok: false,
            error: `Please add at least one line under ${f.label}.`,
          };
        }

        value[f.key] = v;
        break;
      }

      case "iconList": {
        const list: { icon: string; text: string }[] = [];

        for (const [i, r] of items.entries()) {
          const o = (r ?? {}) as Record<string, unknown>;
          const icon = text(o.icon, 300);
          const t = text(o.text, f.max);

          if (!icon && !t) continue;

          if (!t) {
            return {
              ok: false,
              error: `${noun} ${i + 1}: please enter the ${(f.textLabel ?? "text").toLowerCase()}.`,
            };
          }

          if (!(await isImageFile(icon))) {
            return {
              ok: false,
              error: `${noun} ${i + 1}: please upload an image.`,
            };
          }

          list.push({ icon, text: t });
        }

        if (f.required && list.length === 0) {
          return {
            ok: false,
            error: `Please add at least one item under ${f.label}.`,
          };
        }

        value[f.key] = list;
        break;
      }

      case "datedList": {
        const list: { text: string; when: string }[] = [];

        for (const r of items) {
          const o = (r ?? {}) as Record<string, unknown>;
          const t = text(o.text, f.max);

          if (t) {
            list.push({
              text: t,
              when: text(o.when, 30),
            });
          }
        }

        if (f.required && list.length === 0) {
          return {
            ok: false,
            error: `Please add at least one item under ${f.label}.`,
          };
        }

        value[f.key] = list;
        break;
      }

      case "groupList": {
        const list: { title: string; items: string[] }[] = [];

        for (const [i, r] of items.entries()) {
          const o = (r ?? {}) as Record<string, unknown>;
          const title = text(o.title, 80);
          const groupItems = textList(o.items, 12, f.max);

          if (!title && groupItems.length === 0) continue;

          if (!title) {
            return {
              ok: false,
              error: `${noun} ${i + 1}: please enter a title.`,
            };
          }

          if (groupItems.length === 0) {
            return {
              ok: false,
              error: `"${title}": please add at least one point.`,
            };
          }

          list.push({
            title,
            items: groupItems,
          });
        }

        if (f.required && list.length === 0) {
          return {
            ok: false,
            error: `Please add at least one item under ${f.label}.`,
          };
        }

        value[f.key] = list;
        break;
      }
    }
  }

  try {
    await saveAndPrune(
      async () =>
        ((await getPageContentAdmin(pageName)) as Record<string, unknown>)[
          section
        ],
      value,
      () => savePageContent(pageName, section, value),
    );
  } catch (err) {
    console.error("[admin] save page section", err);
    return {
      ok: false,
      error: "Could not save. Please try again.",
    };
  }

  refreshSite();
  return { ok: true };
}

/* ---------------- Public Sections ---------------- */

export async function setPublicSectionEnabled(
  section: "innovation" | "industry" | "career",
  enabled: boolean,
) {
  await requireAdmin();

  if (typeof enabled !== "boolean") {
    throw new Error("Invalid public section setting.");
  }

  const currentSettings = await getPublicSectionSettingsAdmin();
  const key =
    section === "innovation"
      ? "innovationEnabled"
      : section === "industry"
        ? "industryEnabled"
        : "careerEnabled";

  await savePublicSectionSettings({
    ...currentSettings,
    [key]: enabled,
  });

  refreshSite();
}