"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Film, ImageIcon, Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { AboutContent, HeroSlide, StatItem } from "@/lib/home";
import { saveAbout, saveHeroSlides, saveStats } from "@/app/admin/actions";
import ImageUpload from "./ImageUpload";
import VideoUpload from "./VideoUpload";
import { Card, FieldLabel, Notice, inputClass, primaryButton, secondaryButton } from "./ui";

type Status = { tone: "green" | "red"; text: string } | null;

/** Save button + result message shared by the three editors. */
export function useSaver() {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<Status>(null);
  const run = (fn: () => Promise<{ ok: true } | { ok: false; error: string }>, okText: string) => {
    setStatus(null);
    startTransition(async () => {
      const r = await fn();
      setStatus(r.ok ? { tone: "green", text: okText } : { tone: "red", text: r.error });
    });
  };
  return { pending, status, run };
}

export function SaveBar({ pending, status, onSave, disabled }: { pending: boolean; status: Status; onSave: () => void; disabled?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
      <button type="button" onClick={onSave} disabled={pending || disabled} className={primaryButton}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save changes
      </button>
      {status && (
        <div className="min-w-0 flex-1">
          <Notice tone={status.tone}>{status.text}</Notice>
        </div>
      )}
    </div>
  );
}

export function Section({ id, title, text, children }: { id: string; title: string; text: string; children: ReactNode }) {
  return (
    <Card className="scroll-mt-24 p-5 sm:p-6">
      <section id={id} aria-labelledby={`${id}-title`}>
        <h2 id={`${id}-title`} className="font-display text-lg font-semibold text-ink-900">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">{text}</p>
        <div className="mt-5 space-y-5">{children}</div>
      </section>
    </Card>
  );
}

/** Drops the editor-only `uid` key before sending to the server. */
function withoutUid<T extends { uid: number }>(item: T): Omit<T, "uid"> {
  const rest: Partial<T> = { ...item };
  delete rest.uid;
  return rest as Omit<T, "uid">;
}

export const lines = (v: string) => v.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
export const paragraphs = (v: string) =>
  v
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter(Boolean);

/* ---------------- Hero slider ---------------- */

/** `stash` remembers the other background when switching Image ↔ Video, so a mis-click loses nothing. */
type EditSlide = HeroSlide & { uid: number; stash?: { image?: string; video?: string; poster?: string } };

export function HeroEditor({ initial }: { initial: HeroSlide[] }) {
  const nextId = useRef(initial.length);
  const [slides, setSlides] = useState<EditSlide[]>(() => initial.map((s, i) => ({ ...s, uid: i })));
  const [uploading, setUploading] = useState(0);
  const { pending, status, run } = useSaver();

  const update = (uid: number, patch: Partial<EditSlide>) =>
    setSlides((list) => list.map((s) => (s.uid === uid ? { ...s, ...patch } : s)));
  const switchKind = (s: EditSlide, kind: HeroSlide["kind"]) => {
    if (s.kind === kind) return;
    const stash = { ...s.stash, [s.kind]: s.src, ...(s.kind === "video" ? { poster: s.poster } : {}) };
    update(s.uid, { kind, src: stash[kind] ?? "", poster: kind === "video" ? stash.poster : undefined, stash });
  };
  const onUploading = (u: boolean) => setUploading((n) => n + (u ? 1 : -1));
  const move = (i: number, d: -1 | 1) =>
    setSlides((list) => {
      const next = [...list];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });

  return (
    <Section id="hero" title="Hero slider" text="The large rotating banner at the top of the home page (up to 6 slides, shown in this order).">
      {slides.map((s, i) => (
        <div key={s.uid} className="rounded-2xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-ink-900">Slide {i + 1}</p>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" title="Move up" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-ink-900 disabled:opacity-30">
                <ArrowUp className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === slides.length - 1} aria-label="Move down" title="Move down" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-ink-900 disabled:opacity-30">
                <ArrowDown className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setSlides((l) => l.filter((x) => x.uid !== s.uid))} disabled={slides.length === 1} aria-label="Remove slide" title="Remove slide" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="mt-4 grid gap-5 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-ink-900">Background</span>
                <div role="radiogroup" aria-label={`Slide ${i + 1} background type`} className="inline-flex rounded-full bg-slate-100 p-0.5">
                  {(
                    [
                      ["image", "Image", ImageIcon],
                      ["video", "Video", Film],
                    ] as const
                  ).map(([kind, label, Icon]) => (
                    <button
                      key={kind}
                      type="button"
                      role="radio"
                      aria-checked={s.kind === kind}
                      onClick={() => switchKind(s, kind)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        s.kind === kind ? "bg-white text-ink-900 shadow-sm" : "text-slate-500 hover:text-ink-900"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" /> {label}
                    </button>
                  ))}
                </div>
              </div>
              {s.kind === "video" ? (
                <>
                  <VideoUpload
                    key={`video-${s.uid}`}
                    defaultValue={s.src}
                    poster={s.poster}
                    onChange={(url) => update(s.uid, { src: url })}
                    onUploadingChange={onUploading}
                  />
                  <p className="mt-1.5 text-xs text-slate-500">
                    Short, silent loops work best (10–30 s, 1920 px wide, H.264 MP4). The video plays muted.
                  </p>
                  <div className="mt-4">
                    <span className="text-sm font-medium text-ink-900">Cover image</span>
                    <span className="ml-1.5 text-xs text-slate-500">optional · shown while the video loads</span>
                    <ImageUpload
                      key={`poster-${s.uid}-${s.poster ? "set" : "none"}`}
                      name={`hero-poster-${s.uid}`}
                      defaultValue={s.poster ?? ""}
                      aspect="aspect-[21/9]"
                      onChange={(url) => update(s.uid, { poster: url })}
                      onUploadingChange={onUploading}
                    />
                    {s.poster && (
                      <button type="button" onClick={() => update(s.uid, { poster: undefined })} className="mt-1.5 text-xs font-semibold text-slate-500 hover:text-red-600">
                        Remove cover image
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <ImageUpload
                    key={`image-${s.uid}`}
                    name={`hero-${s.uid}`}
                    defaultValue={s.src}
                    aspect="aspect-video"
                    onChange={(url) => update(s.uid, { src: url })}
                    onUploadingChange={onUploading}
                  />
                  <p className="mt-1.5 text-xs text-slate-500">Wide photos work best (at least 1600 px wide).</p>
                </>
              )}
            </div>
            <div className="space-y-4 lg:col-span-3">
              <FieldLabel label="Small heading" hint="Short line above the title, e.g. “In-house Heat Treatment”.">
                <input value={s.eyebrow} maxLength={60} onChange={(e) => update(s.uid, { eyebrow: e.target.value })} className={inputClass} />
              </FieldLabel>
              <FieldLabel label="Title" required>
                <input value={s.title} maxLength={120} onChange={(e) => update(s.uid, { title: e.target.value })} className={inputClass} />
              </FieldLabel>
              <FieldLabel label="Text">
                <textarea rows={3} value={s.text} maxLength={400} onChange={(e) => update(s.uid, { text: e.target.value })} className={inputClass} />
              </FieldLabel>
            </div>
          </div>
        </div>
      ))}
      {slides.length < 6 && (
        <button
          type="button"
          onClick={() => setSlides((l) => [...l, { uid: nextId.current++, kind: "image", src: "", eyebrow: "", title: "", text: "" }])}
          className={secondaryButton}
        >
          <Plus className="h-4 w-4" /> Add slide
        </button>
      )}
      <SaveBar
        pending={pending}
        status={status}
        disabled={uploading > 0}
        onSave={() =>
          run(async () => {
            const r = await saveHeroSlides(slides.map(withoutUid));
            // The server deletes uploads that are no longer used, so forget the remembered other background.
            if (r.ok) setSlides((list) => list.map((sl) => ({ ...sl, stash: undefined })));
            return r;
          }, "Hero slider saved. The home page has been updated.")
        }
      />
    </Section>
  );
}

/* ---------------- About the company ---------------- */

export function AboutEditor({ initial }: { initial: AboutContent }) {
  const [heading, setHeading] = useState(initial.heading);
  const [body, setBody] = useState(initial.paragraphs.join("\n\n"));
  const [image, setImage] = useState(initial.image);
  const [badgeTitle, setBadgeTitle] = useState(initial.badgeTitle);
  const [badgeText, setBadgeText] = useState(initial.badgeText);
  const [materials, setMaterials] = useState(initial.materials.join("\n"));
  const [heat, setHeat] = useState(initial.heatTreatment.join("\n"));
  const [uploading, setUploading] = useState(false);
  const { pending, status, run } = useSaver();

  return (
    <Section id="about" title="About the company" text="The “Welcome to M.V.TECHNICS” section below the hero.">
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <FieldLabel label="Heading" required>
            <input value={heading} maxLength={120} onChange={(e) => setHeading(e.target.value)} className={inputClass} />
          </FieldLabel>
          <FieldLabel label="Text" required hint="Separate paragraphs with an empty line (up to 6).">
            <textarea rows={9} value={body} onChange={(e) => setBody(e.target.value)} className={inputClass} />
          </FieldLabel>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldLabel label="Materials" hint="One per line.">
              <textarea rows={6} value={materials} onChange={(e) => setMaterials(e.target.value)} className={inputClass} />
            </FieldLabel>
            <FieldLabel label="In-house heat treatment" hint="One per line.">
              <textarea rows={6} value={heat} onChange={(e) => setHeat(e.target.value)} className={inputClass} />
            </FieldLabel>
          </div>
        </div>
        <div className="space-y-4 lg:col-span-2">
          <div>
            <span className="text-sm font-medium text-ink-900">
              Photo <span className="text-brand-600">*</span>
            </span>
            <ImageUpload name="about-image" defaultValue={image} aspect="aspect-[4/5]" onChange={setImage} onUploadingChange={setUploading} />
          </div>
          <FieldLabel label="Badge title" hint="Card shown over the photo.">
            <input value={badgeTitle} maxLength={60} onChange={(e) => setBadgeTitle(e.target.value)} className={inputClass} />
          </FieldLabel>
          <FieldLabel label="Badge text">
            <input value={badgeText} maxLength={120} onChange={(e) => setBadgeText(e.target.value)} className={inputClass} />
          </FieldLabel>
        </div>
      </div>
      <SaveBar
        pending={pending}
        status={status}
        disabled={uploading}
        onSave={() =>
          run(
            () =>
              saveAbout({
                heading,
                paragraphs: paragraphs(body),
                image,
                badgeTitle,
                badgeText,
                materials: lines(materials),
                heatTreatment: lines(heat),
              }),
            "About section saved. The home page has been updated.",
          )
        }
      />
    </Section>
  );
}

/* ---------------- Stats ---------------- */

type EditStat = StatItem & { uid: number };

export function StatsEditor({ initial, counts }: { initial: StatItem[]; counts: { products: number; categories: number } }) {
  const nextId = useRef(initial.length);
  const [stats, setStats] = useState<EditStat[]>(() => initial.map((s, i) => ({ ...s, uid: i })));
  const { pending, status, run } = useSaver();
  const update = (uid: number, patch: Partial<StatItem>) =>
    setStats((list) => list.map((s) => (s.uid === uid ? { ...s, ...patch } : s)));

  const preview = (s: StatItem) => {
    const value = s.source === "manual" ? s.value : counts[s.source];
    const label = s.label.replaceAll("{products}", String(counts.products)).replaceAll("{categories}", String(counts.categories));
    return `${s.prefix}${value}${s.suffix} · ${label}`;
  };

  return (
    <Section
      id="stats"
      title="Numbers bar"
      text="The row of figures below the About section. Use {products} or {categories} in a label to show the live count."
    >
      {stats.map((s, i) => (
        <div key={s.uid} className="rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 truncate text-sm">
              <span className="font-semibold text-ink-900">Number {i + 1}</span>
              <span className="text-slate-500"> — {preview(s)}</span>
            </p>
            <button type="button" onClick={() => setStats((l) => l.filter((x) => x.uid !== s.uid))} disabled={stats.length === 1} aria-label="Remove number" title="Remove" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <FieldLabel label="Value" className="lg:col-span-2">
              <select
                value={s.source}
                onChange={(e) => update(s.uid, { source: e.target.value as StatItem["source"] })}
                className={inputClass}
              >
                <option value="manual">Type a number</option>
                <option value="products">Auto: number of products ({counts.products})</option>
                <option value="categories">Auto: number of categories ({counts.categories})</option>
              </select>
            </FieldLabel>
            <FieldLabel label="Number">
              <input
                type="number"
                min={0}
                max={9999999}
                value={s.source === "manual" ? s.value : s.source === "products" ? counts.products : counts.categories}
                disabled={s.source !== "manual"}
                onChange={(e) => update(s.uid, { value: Number(e.target.value) })}
                className={`${inputClass} disabled:opacity-60`}
              />
            </FieldLabel>
            <FieldLabel label="Before" hint="e.g. “ISO ”">
              <input value={s.prefix} maxLength={12} onChange={(e) => update(s.uid, { prefix: e.target.value })} className={inputClass} />
            </FieldLabel>
            <FieldLabel label="After" hint="e.g. “+”">
              <input value={s.suffix} maxLength={12} onChange={(e) => update(s.uid, { suffix: e.target.value })} className={inputClass} />
            </FieldLabel>
            <label className="flex items-center gap-2 self-center pt-5 text-sm text-slate-700">
              <input type="checkbox" checked={s.animate} onChange={(e) => update(s.uid, { animate: e.target.checked })} className="h-4 w-4 accent-brand-600" />
              Count up
            </label>
            <FieldLabel label="Label" required className="sm:col-span-2 lg:col-span-6">
              <input value={s.label} maxLength={80} onChange={(e) => update(s.uid, { label: e.target.value })} className={inputClass} />
            </FieldLabel>
          </div>
        </div>
      ))}
      {stats.length < 6 && (
        <button
          type="button"
          onClick={() => setStats((l) => [...l, { uid: nextId.current++, source: "manual", value: 0, prefix: "", suffix: "", label: "", animate: true }])}
          className={secondaryButton}
        >
          <Plus className="h-4 w-4" /> Add number
        </button>
      )}
      <SaveBar
        pending={pending}
        status={status}
        onSave={() => run(() => saveStats(stats.map(withoutUid)), "Numbers saved. The home page has been updated.")}
      />
    </Section>
  );
}
