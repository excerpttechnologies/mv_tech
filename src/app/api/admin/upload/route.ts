import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { UploadError, mediaUrl, storeUpload } from "@/lib/media";

/** Admin image or video upload (`kind` = "video"). Returns the public URL to store. */
export async function POST(req: Request) {
  if (!(await getAdmin())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  let file: File | null = null;
  let kind: "image" | "video" = "image";
  try {
    const form = await req.formData();
    const value = form.get("file");
    file = value instanceof File ? value : null;
    if (form.get("kind") === "video") kind = "video";
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid upload." }, { status: 400 });
  }
  if (!file) {
    return NextResponse.json({ ok: false, error: kind === "video" ? "Please choose a video." : "Please choose an image." }, { status: 400 });
  }
  try {
    const stored = await storeUpload(file, kind);
    return NextResponse.json({ ok: true, url: mediaUrl(stored.id) });
  } catch (err) {
    if (err instanceof UploadError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
    }
    console.error("[upload] failed", err);
    return NextResponse.json({ ok: false, error: "Upload failed. Please try again." }, { status: 500 });
  }
}
