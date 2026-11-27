import "server-only";
import { Readable } from "node:stream";
import mongoose from "mongoose";
import { getNativeDb } from "./db";

const { GridFSBucket, ObjectId } = mongoose.mongo;

/**
 * Uploaded files (product images, hero videos, CV/resumes) live in MongoDB
 * GridFS so they survive redeploys and work on any host. Images and videos are
 * served publicly from /api/media/<id>; resumes only to a signed-in admin via
 * /api/admin/files/<id>.
 */
export type FileKind = "image" | "video" | "resume";

/** Validation failure whose message is safe to show to the user. */
export class UploadError extends Error {}

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

/** MP4 "ftyp" brands browsers can play (excludes AVIF/HEIC images and QuickTime). */
const MP4_BRANDS = new Set(["isom", "iso2", "iso3", "iso4", "iso5", "iso6", "mp41", "mp42", "avc1", "M4V ", "dash", "mmp4", "MSNV"]);

type Detected = { contentType: string; ext: string };

const startsWith = (buf: Buffer, bytes: number[], offset = 0) =>
  bytes.every((b, i) => buf[offset + i] === b);

/** Detects the real file type from its first bytes instead of trusting the browser. */
export function detectType(buf: Buffer, kind: FileKind): Detected | null {
  if (kind === "image") {
    if (startsWith(buf, [0xff, 0xd8, 0xff])) return { contentType: "image/jpeg", ext: "jpg" };
    if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47])) return { contentType: "image/png", ext: "png" };
    if (startsWith(buf, [0x47, 0x49, 0x46, 0x38])) return { contentType: "image/gif", ext: "gif" };
    if (startsWith(buf, [0x52, 0x49, 0x46, 0x46]) && startsWith(buf, [0x57, 0x45, 0x42, 0x50], 8))
      return { contentType: "image/webp", ext: "webp" };
    if (startsWith(buf, [0x66, 0x74, 0x79, 0x70], 4) && buf.subarray(8, 12).toString() === "avif")
      return { contentType: "image/avif", ext: "avif" };
    return null;
  }
  if (kind === "video") {
    if (startsWith(buf, [0x66, 0x74, 0x79, 0x70], 4) && MP4_BRANDS.has(buf.subarray(8, 12).toString("latin1")))
      return { contentType: "video/mp4", ext: "mp4" };
    if (startsWith(buf, [0x1a, 0x45, 0xdf, 0xa3])) return { contentType: "video/webm", ext: "webm" };
    return null;
  }
  if (startsWith(buf, [0x25, 0x50, 0x44, 0x46])) return { contentType: "application/pdf", ext: "pdf" };
  if (startsWith(buf, [0x50, 0x4b, 0x03, 0x04]))
    return {
      contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ext: "docx",
    };
  if (startsWith(buf, [0xd0, 0xcf, 0x11, 0xe0])) return { contentType: "application/msword", ext: "doc" };
  return null;
}

async function bucket() {
  return new GridFSBucket(await getNativeDb(), { bucketName: "media" });
}

export type StoredFile = { id: string; filename: string; contentType: string; size: number };

/** Validates and stores an uploaded file. Throws UploadError for invalid files. */
export async function storeUpload(file: File, kind: FileKind): Promise<StoredFile> {
  if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) {
    throw new UploadError("Please choose a file to upload.");
  }
  const max = kind === "video" ? MAX_VIDEO_BYTES : MAX_UPLOAD_BYTES;
  if (file.size > max) {
    throw new UploadError(`File is too large. The maximum size is ${max / 1024 / 1024} MB.`);
  }
  // Only the first bytes are needed to recognise the type.
  const head = Buffer.from(await file.slice(0, 16).arrayBuffer());
  const type = detectType(head, kind);
  if (!type) {
    throw new UploadError(
      kind === "image"
        ? "Unsupported image. Please upload a JPG, PNG, WebP, GIF or AVIF file."
        : kind === "video"
          ? "Unsupported video. Please upload an MP4 (H.264) or WebM file."
          : "Unsupported file. Please upload your CV as a PDF, DOC or DOCX file.",
    );
  }
  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9-_ ]+/g, "")
      .trim()
      .slice(0, 80) || kind;
  const filename = `${base}.${type.ext}`;

  const b = await bucket();
  const id = new ObjectId();
  await new Promise<void>((resolve, reject) => {
    const stream = b.openUploadStreamWithId(id, filename, {
      metadata: { kind, contentType: type.contentType },
    });
    stream.once("finish", () => resolve());
    stream.once("error", reject);
    // Stream the file in, so a large video is not copied into memory again.
    const source = Readable.fromWeb(file.stream() as import("node:stream/web").ReadableStream);
    source.once("error", (err) => {
      // Remove the chunks written so far instead of leaving a broken file behind.
      stream.abort().finally(() => reject(err));
    });
    source.pipe(stream);
  });
  return { id: id.toHexString(), filename, contentType: type.contentType, size: file.size };
}

export async function readFile(id: string, kind: FileKind) {
  if (!ObjectId.isValid(id)) return null;
  const b = await bucket();
  const _id = new ObjectId(id);
  const [info] = await b.find({ _id }).limit(1).toArray();
  if (!info || info.metadata?.kind !== kind) return null;
  const chunks: Buffer[] = [];
  for await (const chunk of b.openDownloadStream(_id)) chunks.push(chunk as Buffer);
  return {
    data: Buffer.concat(chunks),
    filename: info.filename,
    contentType: (info.metadata?.contentType as string) || "application/octet-stream",
  };
}

/**
 * Public media (images and videos) for /api/media/<id>. Returns the file info
 * and a function that streams all of it, or one byte range (video seeking).
 */
export async function openPublicMedia(id: string) {
  if (!ObjectId.isValid(id)) return null;
  const b = await bucket();
  const _id = new ObjectId(id);
  const [info] = await b.find({ _id }).limit(1).toArray();
  const kind = info?.metadata?.kind;
  if (!info || (kind !== "image" && kind !== "video")) return null;
  return {
    kind: kind as "image" | "video",
    size: info.length,
    contentType: (info.metadata?.contentType as string) || "application/octet-stream",
    /** `end` is inclusive, like the HTTP Range header. */
    stream: (start?: number, end?: number) =>
      start === undefined ? b.openDownloadStream(_id) : b.openDownloadStream(_id, { start, end: (end ?? info.length - 1) + 1 }),
  };
}

/** The kind of an uploaded file ("image" | "video" | "resume"), or null if it does not exist. */
export async function mediaKind(id: string): Promise<FileKind | null> {
  if (!ObjectId.isValid(id)) return null;
  const [info] = await (await bucket()).find({ _id: new ObjectId(id) }).limit(1).toArray();
  return (info?.metadata?.kind as FileKind | undefined) ?? null;
}

export async function deleteFile(id: string | undefined | null) {
  if (!id || !ObjectId.isValid(id)) return;
  try {
    await (await bucket()).delete(new ObjectId(id));
  } catch {
    // Already gone; nothing to clean up.
  }
}

export const mediaUrl = (id: string) => `/api/media/${id}`;

/** Returns the GridFS id when `url` points at an uploaded image. */
export function mediaIdFromUrl(url: string | undefined | null) {
  const m = url?.match(/^\/api\/media\/([a-f0-9]{24})$/);
  return m ? m[1] : null;
}
