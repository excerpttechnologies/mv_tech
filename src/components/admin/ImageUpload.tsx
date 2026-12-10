"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw } from "lucide-react";
import { readApiResult } from "@/lib/api-result";

/**
 * Uploads the chosen image straight away (to GridFS via /api/admin/upload)
 * and keeps the returned URL in a hidden input for the surrounding form.
 */
export default function ImageUpload({
  name,
  defaultValue = "",
  onUploadingChange,
  onChange,
  aspect = "aspect-[7/5]",
  contain = false,
}: {
  name: string;
  defaultValue?: string;
  onUploadingChange?: (uploading: boolean) => void;
  /** Called with the new image URL after a successful upload. */
  onChange?: (url: string) => void;
  /** Tailwind aspect-ratio class for the preview box. */
  aspect?: string;
  /** Show the whole image (for icons and logos) instead of filling the box. */
  contain?: boolean;
}) {
  const [url, setUrl] = useState(defaultValue);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setError("Image is larger than 5 MB. Please choose a smaller file.");
      return;
    }
    setUploading(true);
    onUploadingChange?.(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const result = await readApiResult<{ url: string }>(res);
      if (!result.ok) throw new Error(result.error);
      setUrl(result.url);
      onChange?.(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={url} />
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) upload(file);
        }}
        className={`group relative mt-1.5 flex ${aspect} w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-brand-500 focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/15 disabled:cursor-wait`}
      >
        {url ? (
          <>
            <Image src={url} alt="Image preview" fill unoptimized sizes="400px" className={contain ? "object-contain p-4" : "object-cover"} />
            <span className="absolute inset-0 flex items-center justify-center gap-2 bg-ink-950/55 text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
              <RefreshCw className="h-4 w-4" /> Replace image
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-2 px-6 text-center">
            <ImagePlus className="h-8 w-8 text-brand-600" />
            <span className="text-sm font-semibold text-ink-900">Click or drop an image here</span>
            <span className="text-xs text-slate-500">JPG, PNG, WebP, GIF or AVIF · up to 5 MB</span>
          </span>
        )}
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center gap-2 bg-white/80 text-sm font-semibold text-ink-900">
            <Loader2 className="h-5 w-5 animate-spin text-brand-600" /> Uploading…
          </span>
        )}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
