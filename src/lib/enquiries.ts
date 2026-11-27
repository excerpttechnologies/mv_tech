import "server-only";
import { isValidObjectId } from "mongoose";
import { connectDb } from "./db";
import { EnquiryModel, type EnquiryDoc } from "./models";

export type EnquiryReply = { message: string; sentBy: string; sentAt: string };

/** Messages from the contact form and the "Get a quote" modal. */
export type Enquiry = {
  id: string;
  type: "contact" | "quote";
  name: string;
  email: string;
  subject: string;
  phone: string;
  product: string;
  message: string;
  read: boolean;
  replies: EnquiryReply[];
  createdAt: string;
};

const toEnquiry = (d: EnquiryDoc): Enquiry => ({
  id: d._id.toString(),
  type: d.type,
  name: d.name,
  email: d.email,
  subject: d.subject,
  phone: d.phone ?? "",
  product: d.product ?? "",
  message: d.message ?? "",
  read: Boolean(d.read),
  replies: (d.replies ?? []).map((r) => ({
    message: r.message,
    sentBy: r.sentBy,
    sentAt: new Date(r.sentAt).toISOString(),
  })),
  createdAt: new Date(d.createdAt).toISOString(),
});

/** Stores a new enquiry and returns its id. */
export async function saveEnquiry(input: Omit<Enquiry, "id" | "read" | "createdAt" | "replies">) {
  await connectDb();
  const doc = await EnquiryModel.create(input);
  return doc._id.toString();
}

export type EnquiryFilter = "all" | "unread" | "unreplied" | "contact" | "quote";

export async function listEnquiries(filter: EnquiryFilter = "all") {
  await connectDb();
  const query =
    filter === "unread"
      ? { read: false }
      : filter === "unreplied"
        ? { "replies.0": { $exists: false } }
        : filter === "contact" || filter === "quote"
          ? { type: filter }
          : {};
  const docs = await EnquiryModel.find(query).sort({ createdAt: -1 }).limit(500).lean<EnquiryDoc[]>();
  return docs.map(toEnquiry);
}

export async function getEnquiry(id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDb();
  const doc = await EnquiryModel.findById(id).lean<EnquiryDoc>();
  return doc ? toEnquiry(doc) : null;
}

/** Records a sent reply; replying also marks the enquiry as read. */
export async function addEnquiryReply(id: string, message: string, sentBy: string) {
  if (!isValidObjectId(id)) return;
  await connectDb();
  await EnquiryModel.updateOne(
    { _id: id },
    { $push: { replies: { message, sentBy, sentAt: new Date() } }, $set: { read: true } },
  );
}

export async function setEnquiryRead(id: string, read: boolean) {
  if (!isValidObjectId(id)) return;
  await connectDb();
  await EnquiryModel.updateOne({ _id: id }, { $set: { read } });
}

export async function deleteEnquiry(id: string) {
  if (!isValidObjectId(id)) return;
  await connectDb();
  await EnquiryModel.deleteOne({ _id: id });
}

export async function enquiryCounts() {
  await connectDb();
  const [total, unread] = await Promise.all([
    EnquiryModel.countDocuments(),
    EnquiryModel.countDocuments({ read: false }),
  ]);
  return { total, unread };
}

export type WeeklyEnquiries = { week: string; label: string; contact: number; quote: number };

/** Contact vs quote enquiries per week (Monday start) for the last `weeks` weeks, oldest first. */
export async function enquiriesByWeek(weeks = 8): Promise<WeeklyEnquiries[]> {
  await connectDb();
  const DAY = 86_400_000;
  const now = new Date();
  // Monday 00:00 (server time) of the current week.
  const thisMonday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const buckets = Array.from({ length: weeks }, (_, i) => {
    const start = new Date(thisMonday.getTime() - (weeks - 1 - i) * 7 * DAY);
    return {
      start,
      week: start.toISOString().slice(0, 10),
      label: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(start),
      contact: 0,
      quote: 0,
    };
  });
  const docs = await EnquiryModel.find({ createdAt: { $gte: buckets[0].start } })
    .select("type createdAt")
    .lean<{ type: "contact" | "quote"; createdAt: Date }[]>();
  for (const d of docs) {
    const i = Math.floor((new Date(d.createdAt).getTime() - buckets[0].start.getTime()) / (7 * DAY));
    const b = buckets[Math.min(Math.max(i, 0), weeks - 1)];
    b[d.type === "quote" ? "quote" : "contact"] += 1;
  }
  return buckets.map(({ week, label, contact, quote }) => ({ week, label, contact, quote }));
}
