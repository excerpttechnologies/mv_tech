import "server-only";
import mongoose, { Schema, type Model, type Types } from "mongoose";
import type { ProductCategory } from "@/data/products";

/**
 * Mongoose models. Collection names are fixed explicitly so existing data
 * keeps working. `mongoose.models.X ||` avoids re-compiling on hot reload.
 */
function defineModel<T>(name: string, schema: Schema<T>, collection: string): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema, collection);
}

const trimmed = { type: String, trim: true, default: "" } as const;

/* ---------------- Product ---------------- */

export interface ProductDoc {
  _id: Types.ObjectId;
  slug: string;
  name: string;
  category: ProductCategory;
  image: string;
  thumb?: string;
  description: string[];
  benefits: string[];
  visible: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<ProductDoc>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    // Slug of a document in the categories collection (validated when saving).
    category: { type: String, required: true, trim: true },
    image: { type: String, required: true },
    thumb: { type: String },
    description: { type: [String], default: [] },
    benefits: { type: [String], default: [] },
    // Older documents have no value here; they count as visible.
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
productSchema.index({ order: 1, createdAt: 1 });

export const ProductModel = defineModel("Product", productSchema, "products");

/* ---------------- Category ---------------- */

export interface CategoryDoc {
  _id: Types.ObjectId;
  slug: string;
  title: string;
  short: string;
  blurb: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<CategoryDoc>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    short: { type: String, trim: true, maxlength: 40, default: "" },
    blurb: { type: String, trim: true, maxlength: 300, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
categorySchema.index({ order: 1, createdAt: 1 });

export const CategoryModel = defineModel("Category", categorySchema, "categories");

/* ---------------- Job ---------------- */

export interface JobDoc {
  _id: Types.ObjectId;
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  description: string;
  requirements: string[];
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const jobSchema = new Schema<JobDoc>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    department: trimmed,
    location: trimmed,
    type: trimmed,
    experience: trimmed,
    description: { type: String, required: true },
    requirements: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
jobSchema.index({ active: 1, createdAt: -1 });

export const JobModel = defineModel("Job", jobSchema, "jobs");

/* ---------------- Application ---------------- */

export interface StoredFileDoc {
  id: string;
  filename: string;
  contentType: string;
  size: number;
}

export interface ApplicationDoc {
  _id: Types.ObjectId;
  jobId: Types.ObjectId | null;
  jobTitle: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  resume: StoredFileDoc | null;
  status: "new" | "reviewed";
  createdAt: Date;
  updatedAt: Date;
}

const storedFileSchema = new Schema<StoredFileDoc>(
  {
    id: { type: String, required: true },
    filename: { type: String, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { _id: false },
);

const applicationSchema = new Schema<ApplicationDoc>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", default: null },
    jobTitle: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    message: trimmed,
    resume: { type: storedFileSchema, default: null },
    status: { type: String, enum: ["new", "reviewed"], default: "new" },
  },
  { timestamps: true },
);
applicationSchema.index({ createdAt: -1 });

export const ApplicationModel = defineModel("Application", applicationSchema, "applications");

/* ---------------- Enquiry ---------------- */

export interface EnquiryReplyDoc {
  message: string;
  sentBy: string;
  sentAt: Date;
}

export interface EnquiryDoc {
  _id: Types.ObjectId;
  type: "contact" | "quote";
  name: string;
  email: string;
  subject: string;
  phone: string;
  product: string;
  message: string;
  read: boolean;
  replies: EnquiryReplyDoc[];
  createdAt: Date;
  updatedAt: Date;
}

const enquiryReplySchema = new Schema<EnquiryReplyDoc>(
  {
    message: { type: String, required: true },
    sentBy: { type: String, required: true },
    sentAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const enquirySchema = new Schema<EnquiryDoc>(
  {
    type: { type: String, enum: ["contact", "quote"], default: "contact" },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    phone: trimmed,
    product: trimmed,
    message: { type: String, default: "" },
    read: { type: Boolean, default: false },
    replies: { type: [enquiryReplySchema], default: [] },
  },
  { timestamps: true },
);
enquirySchema.index({ createdAt: -1 });

export const EnquiryModel = defineModel("Enquiry", enquirySchema, "enquiries");

/* ---------------- Settings & internal flags ---------------- */

export interface SettingDoc {
  _id: string;
  value: unknown; // ContactInput for "contact", home-page sections for "home-*"
  updatedAt: Date;
}

const settingSchema = new Schema<SettingDoc>(
  {
    _id: { type: String },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: { createdAt: false, updatedAt: true } },
);

export const SettingModel = defineModel("Setting", settingSchema, "settings");

export interface MetaDoc {
  _id: string;
  at: Date;
}

const metaSchema = new Schema<MetaDoc>({ _id: { type: String }, at: { type: Date, default: Date.now } });

export const MetaModel = defineModel("Meta", metaSchema, "meta");

/* ---------------- Visitor analytics ---------------- */

/** Keep daily analytics for ~13 months, then MongoDB removes them automatically. */
const ANALYTICS_TTL_SECONDS = 60 * 60 * 24 * 400;

/** One document per anonymous visitor id (random cookie, no personal data). */
export interface VisitorDoc {
  _id: string;
  firstSeen: Date;
  lastSeen: Date;
}

const visitorSchema = new Schema<VisitorDoc>(
  {
    _id: { type: String },
    firstSeen: { type: Date, default: Date.now },
    lastSeen: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

export const VisitorModel = defineModel("Visitor", visitorSchema, "visitors");

/** Which visitors came on a given day (India time) and how many pages each viewed. */
export interface DailyVisitDoc {
  day: string; // YYYY-MM-DD
  vid: string;
  views: number;
  createdAt: Date;
}

const dailyVisitSchema = new Schema<DailyVisitDoc>(
  {
    day: { type: String, required: true },
    vid: { type: String, required: true },
    views: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now, expires: ANALYTICS_TTL_SECONDS },
  },
  { versionKey: false },
);
dailyVisitSchema.index({ day: 1, vid: 1 }, { unique: true });

export const DailyVisitModel = defineModel("DailyVisit", dailyVisitSchema, "visits_daily");

/** Page views per page per day. */
export interface DailyPageDoc {
  day: string;
  path: string;
  views: number;
  createdAt: Date;
}

const dailyPageSchema = new Schema<DailyPageDoc>(
  {
    day: { type: String, required: true },
    path: { type: String, required: true },
    views: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now, expires: ANALYTICS_TTL_SECONDS },
  },
  { versionKey: false },
);
dailyPageSchema.index({ day: 1, path: 1 }, { unique: true });

export const DailyPageModel = defineModel("DailyPage", dailyPageSchema, "pageviews_daily");
