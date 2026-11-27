"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, X } from "lucide-react";
import type { CapabilitiesContent, CapabilityPage } from "@/lib/capabilities";
import { saveCapabilitiesSection, saveCapabilityPage } from "@/app/admin/actions";
import { readApiResult } from "@/lib/api-result";
import ImageUpload from "./ImageUpload";
import { SaveBar, Section, lines, paragraphs, useSaver } from "./HomeEditors";
import { FieldLabel, inputClass, secondaryButton } from "./ui";

/* ---------------- Section heading ---------------- */

export function CapabilitiesHeadingEditor({ initial }: { initial: CapabilitiesContent["section"] }) {
  const [eyebrow, setEyebrow] = useState(initial.eyebrow);
  const [title, setTitle] = useState(initial.title);
  const { pending, status, run } = useSaver();
  return (
    <Section id="heading" title="Section heading" text="The heading above the two cards on the home page.">
      <div className="grid gap-4 sm:grid-cols-3">
        <FieldLabel label="Small label" hint="e.g. “Capabilities”">
          <input value={eyebrow} maxLength={40} onChange={(e) => setEyebrow(e.target.value)} className={inputClass} />
        </FieldLabel>
        <FieldLabel label="Title" required className="sm:col-span-2">
          <input value={title} maxLength={140} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
        </FieldLabel>
      </div>
      <SaveBar
        pending={pending}
        status={status}
        onSave={() => run(() => saveCapabilitiesSection({ eyebrow, title }), "Heading saved. The home page has been updated.")}
      />
    </Section>
  );
}

/* ---------------- Gallery ---------------- */

function GalleryEditor({
  images,
  onChange,
  onBusy,
}: {
  images: string[];
  onChange: (next: string[]) => void;
  onBusy: (busy: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState("");

  async function addFiles(files: FileList) {
    const list = Array.from(files);
    if (list.length === 0) return;
    setError("");
    onBusy(true);
    setProgress({ done: 0, total: list.length });
    const added: string[] = [];
    const failed: string[] = [];
    for (const [i, file] of list.entries()) {
      try {
        if (file.size > 5 * 1024 * 1024) throw new Error("larger than 5 MB");
        const body = new FormData();
        body.append("file", file);
        const result = await readApiResult<{ url: string }>(await fetch("/api/admin/upload", { method: "POST", body }));
        if (!result.ok) throw new Error(result.error);
        added.push(result.url);
      } catch (err) {
        failed.push(`${file.name} (${err instanceof Error ? err.message : "upload failed"})`);
      }
      setProgress({ done: i + 1, total: list.length });
    }
    onChange([...images, ...added]);
    if (failed.length) setError(`Not uploaded: ${failed.join(", ")}`);
    setProgress(null);
    onBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  const move = (i: number, d: -1 | 1) => {
    const next = [...images];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-medium text-ink-900">
          Photo gallery <span className="font-normal text-slate-500">({images.length} photos, shown in this order)</span>
        </span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />
        <button type="button" onClick={() => inputRef.current?.click()} disabled={progress !== null} className={secondaryButton}>
          {progress ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {progress ? `Uploading ${progress.done}/${progress.total}…` : "Add photos"}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {images.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          No photos. The gallery is hidden on the page until you add some.
        </p>
      ) : (
        <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {images.map((src, i) => (
            <li key={`${i}-${src}`} className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">
              <Image src={src} alt="" fill sizes="160px" className="object-cover" />
              <span className="absolute left-1.5 top-1.5 rounded-md bg-ink-950/70 px-1.5 text-[11px] font-semibold text-white">{i + 1}</span>
              <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                <span className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move photo ${i + 1} left`} className="rounded-md bg-white/90 p-1 text-ink-900 shadow disabled:opacity-40">
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label={`Move photo ${i + 1} right`} className="rounded-md bg-white/90 p-1 text-ink-900 shadow disabled:opacity-40">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </span>
                <button type="button" onClick={() => onChange(images.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`} className="rounded-md bg-white/90 p-1 text-red-600 shadow">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------------- Card + detail page ---------------- */

export function CapabilityPageEditor({
  pageKey,
  initial,
  label,
  path,
}: {
  pageKey: "manufacturing" | "research";
  initial: CapabilityPage;
  label: string;
  path: string;
}) {
  const [title, setTitle] = useState(initial.title);
  const [summary, setSummary] = useState(initial.summary);
  const [image, setImage] = useState(initial.image);
  const [pageTitle, setPageTitle] = useState(initial.pageTitle);
  const [pageHeading, setPageHeading] = useState(initial.pageHeading);
  const [body, setBody] = useState(initial.paragraphs.join("\n\n"));
  const [tools, setTools] = useState(initial.tools.join("\n"));
  const [gallery, setGallery] = useState(initial.gallery);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { pending, status, run } = useSaver();

  return (
    <Section
      id={pageKey}
      title={label}
      text={`The home page card and its “Read more” page (${path}).`}
    >
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldLabel label="Card title (home page)" required>
              <input value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
            </FieldLabel>
            <FieldLabel label="Page title" required>
              <input value={pageTitle} maxLength={80} onChange={(e) => setPageTitle(e.target.value)} className={inputClass} />
            </FieldLabel>
          </div>
          <FieldLabel label="Summary" required hint="Shown on the home page card and at the top of the page.">
            <textarea rows={3} value={summary} maxLength={500} onChange={(e) => setSummary(e.target.value)} className={inputClass} />
          </FieldLabel>
          <FieldLabel label="Page heading" hint="The large heading beside the text on the page.">
            <input value={pageHeading} maxLength={120} onChange={(e) => setPageHeading(e.target.value)} className={inputClass} />
          </FieldLabel>
          <FieldLabel label="Page text" required hint="Separate paragraphs with an empty line (up to 10).">
            <textarea rows={10} value={body} onChange={(e) => setBody(e.target.value)} className={inputClass} />
          </FieldLabel>
          {pageKey === "research" && (
            <FieldLabel label="Tools we work with" hint="One per line (shown as tags on the page).">
              <textarea rows={4} value={tools} onChange={(e) => setTools(e.target.value)} className={inputClass} />
            </FieldLabel>
          )}
        </div>
        <div className="lg:col-span-2">
          <span className="text-sm font-medium text-ink-900">
            Main image <span className="text-brand-600">*</span>
          </span>
          <ImageUpload name={`${pageKey}-image`} defaultValue={image} aspect="aspect-video" onChange={setImage} onUploadingChange={setUploading} />
          <p className="mt-1.5 text-xs text-slate-500">Used on the home page card and as the page banner.</p>
        </div>
      </div>
      <GalleryEditor images={gallery} onChange={setGallery} onBusy={setBusy} />
      <SaveBar
        pending={pending}
        status={status}
        disabled={busy || uploading}
        onSave={() =>
          run(
            () =>
              saveCapabilityPage(pageKey, {
                title,
                summary,
                image,
                pageTitle,
                pageHeading,
                paragraphs: paragraphs(body),
                gallery,
                tools: lines(tools),
              }),
            `${label} saved. The home page and ${path} have been updated.`,
          )
        }
      />
    </Section>
  );
}
