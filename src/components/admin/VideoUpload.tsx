"use client";

import { useRef, useState } from "react";
import { Film, Loader2, RefreshCw } from "lucide-react";
import { readApiResult } from "@/lib/api-result";

const MAX_MB = 50;

/** POSTs the file with XMLHttpRequest, which (unlike fetch) reports upload progress. */
function send(file: File, onProgress: (pct: number) => void) {
  return new Promise<Response>((resolve, reject) => {
    const body = new FormData();
    body.append("kind", "video");
    body.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () =>
      resolve(new Response(xhr.responseText, { status: xhr.status, headers: { "Content-Type": xhr.getResponseHeader("Content-Type") ?? "" } }));
    xhr.onerror = () => reject(new Error("Upload failed. Please check your connection and try again."));
    xhr.send(body);
  });
}

/** Uploads a background video (MP4/WebM, up to 50 MB) and reports its URL. */
export default function VideoUpload({
  defaultValue = "",
  poster,
  onChange,
  onUploadingChange,
}: {
  defaultValue?: string;
  poster?: string;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
}) {
  const [url, setUrl] = useState(defaultValue);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const uploading = progress !== null;

  async function upload(file: File) {
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Video is larger than ${MAX_MB} MB. Please compress it or choose a shorter clip.`);
      return;
    }
    setProgress(0);
    onUploadingChange?.(true);
    setError("");
    try {
      const result = await readApiResult<{ url: string }>(await send(file, setProgress));
      if (!result.ok) throw new Error(result.error);
      setUrl(result.url);
      onChange(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setProgress(null);
      onUploadingChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/webm"
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose a video"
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
        className="group relative mt-1.5 flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-brand-500 focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/15 disabled:cursor-wait"
      >
        {url ? (
          <>
            <video key={url} src={url} poster={poster} muted loop autoPlay playsInline className="absolute inset-0 h-full w-full bg-ink-900 object-cover" />
            <span className="absolute inset-0 flex items-center justify-center gap-2 bg-ink-950/55 text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
              <RefreshCw className="h-4 w-4" /> Replace video
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-2 px-6 text-center">
            <Film className="h-8 w-8 text-brand-600" />
            <span className="text-sm font-semibold text-ink-900">Click or drop a video here</span>
            <span className="text-xs text-slate-500">MP4 or WebM · up to {MAX_MB} MB</span>
          </span>
        )}
        {uploading && (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/85 px-8 text-sm font-semibold text-ink-900">
            <span className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
              {progress < 100 ? `Uploading… ${progress}%` : "Saving…"}
            </span>
            <span className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-200">
              <span className="block h-full rounded-full bg-brand-600 transition-[width]" style={{ width: `${progress}%` }} />
            </span>
          </span>
        )}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
