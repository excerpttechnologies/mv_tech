"use client";

import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { savePageSection } from "@/app/admin/actions";
import { PAGE_SCHEMAS, type Field, type PageName, type SectionSchema } from "@/lib/page-schema";
import ImageUpload from "./ImageUpload";
import { SaveBar, Section, lines, paragraphs, useSaver } from "./HomeEditors";
import { RowTools, swap } from "./MachineryEditors";
import { FieldLabel, inputClass, secondaryButton } from "./ui";

/** One list row. `items` (groupList) is edited as one-per-line text. */
type Row = { uid: number; icon?: string; text: string; when?: string; title?: string; items?: string };
type Values = Record<string, string | Row[]>;

const isList = (f: Field) => f.kind === "iconList" || f.kind === "datedList" || f.kind === "groupList";

/** Stored value → form value (lists get a stable uid for React keys). */
function toForm(fields: Field[], initial: Record<string, unknown>): Values {
  const out: Values = {};
  for (const f of fields) {
    const v = initial[f.key];
    if (f.kind === "paragraphs") out[f.key] = Array.isArray(v) ? v.join("\n\n") : "";
    else if (f.kind === "lines") out[f.key] = Array.isArray(v) ? v.join("\n") : "";
    else if (f.kind === "groupList")
      out[f.key] = (Array.isArray(v) ? v : []).map((g: { title: string; items: string[] }, i) => ({
        uid: i,
        text: "",
        title: g.title,
        items: g.items.join("\n"),
      }));
    else if (isList(f)) out[f.key] = (Array.isArray(v) ? v : []).map((r: Omit<Row, "uid">, i) => ({ ...r, uid: i }));
    else out[f.key] = typeof v === "string" ? v : "";
  }
  return out;
}

/** Form value → what the server action expects. */
function fromForm(fields: Field[], values: Values) {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const v = values[f.key];
    if (f.kind === "paragraphs") out[f.key] = paragraphs(v as string);
    else if (f.kind === "lines") out[f.key] = lines(v as string);
    else if (f.kind === "iconList") out[f.key] = (v as Row[]).map(({ icon, text }) => ({ icon, text }));
    else if (f.kind === "datedList") out[f.key] = (v as Row[]).map(({ text, when }) => ({ text, when }));
    else if (f.kind === "groupList") out[f.key] = (v as Row[]).map((r) => ({ title: r.title ?? "", items: lines(r.items ?? "") }));
    else out[f.key] = v;
  }
  return out;
}

/** One editable section of the About Us or Career page, drawn from its schema. */
export function PageSectionEditor({
  page,
  section,
  initial,
  okText,
}: {
  page: PageName;
  section: string;
  initial: Record<string, unknown>;
  okText: string;
}) {
  const schema: SectionSchema = (PAGE_SCHEMAS[page] as Record<string, SectionSchema>)[section];
  // New rows get ids above any existing row index.
  const nextId = useRef(1000);
  const [values, setValues] = useState<Values>(() => toForm(schema.fields, initial));
  const [uploading, setUploading] = useState(0);
  const { pending, status, run } = useSaver();

  const set = (key: string, v: string | Row[]) => setValues((all) => ({ ...all, [key]: v }));
  const onUploading = (u: boolean) => setUploading((n) => n + (u ? 1 : -1));

  const images = schema.fields.filter((f) => f.kind === "image");
  const texts = schema.fields.filter((f) => f.kind !== "image" && !isList(f));
  const lists = schema.fields.filter(isList);

  function input(f: Field) {
    const v = values[f.key] as string;
    const hint = f.hint ?? (f.kind === "lines" ? `${lines(v).length} listed` : undefined);
    return (
      <FieldLabel key={f.key} label={f.label} required={f.required} hint={hint}>
        {f.kind === "text" ? (
          <input value={v} maxLength={f.max} onChange={(e) => set(f.key, e.target.value)} className={inputClass} />
        ) : (
          <textarea
            rows={f.kind === "paragraphs" ? 9 : f.kind === "lines" ? 6 : f.max > 800 ? 6 : 3}
            value={v}
            maxLength={f.kind === "textarea" ? f.max : undefined}
            onChange={(e) => set(f.key, e.target.value)}
            className={inputClass}
          />
        )}
      </FieldLabel>
    );
  }

  return (
    <Section id={section} title={schema.title} text={schema.text}>
      {images.length > 0 ? (
        <div className="grid gap-5 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-3">{texts.map(input)}</div>
          <div className="space-y-4 lg:col-span-2">
            {images.map((f) => (
              <div key={f.key}>
                <span className="text-sm font-medium text-ink-900">
                  {f.label} {f.required && <span className="text-brand-600">*</span>}
                </span>
                <ImageUpload
                  name={`${page}-${section}-${f.key}`}
                  defaultValue={values[f.key] as string}
                  aspect="aspect-video"
                  contain={section === "quality"}
                  onChange={(url) => set(f.key, url)}
                  onUploadingChange={onUploading}
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">{texts.map(input)}</div>
      )}

      {lists.map((f) => (
        <ListField
          key={f.key}
          field={f}
          rows={values[f.key] as Row[]}
          onChange={(rows) => set(f.key, rows)}
          newRow={() => ({
            uid: nextId.current++,
            text: "",
            ...(f.kind === "iconList" ? { icon: "" } : f.kind === "groupList" ? { title: "", items: "" } : { when: "" }),
          })}
          uploadName={`${page}-${section}-${f.key}`}
          onUploading={onUploading}
        />
      ))}

      <SaveBar
        pending={pending}
        status={status}
        disabled={uploading > 0}
        onSave={() => run(() => savePageSection(page, section, fromForm(schema.fields, values)), okText)}
      />
    </Section>
  );
}

function ListField({
  field: f,
  rows,
  onChange,
  newRow,
  uploadName,
  onUploading,
}: {
  field: Field;
  rows: Row[];
  onChange: (rows: Row[]) => void;
  newRow: () => Row;
  uploadName: string;
  onUploading: (u: boolean) => void;
}) {
  const update = (uid: number, patch: Partial<Row>) => onChange(rows.map((r) => (r.uid === uid ? { ...r, ...patch } : r)));
  const noun = f.noun ?? (f.kind === "iconList" ? "card" : "item");
  const textLabel = f.textLabel ?? "Text";
  const max = f.maxItems ?? 20;

  return (
    <div>
      <p className="text-sm font-medium text-ink-900">
        {f.label} {f.required && <span className="text-brand-600">*</span>}
        <span className="ml-2 text-xs font-normal text-slate-500">
          {rows.length} of max {max}
        </span>
      </p>
      <ul className={`mt-2 grid gap-4 ${f.kind === "datedList" ? "md:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3"}`}>
        {rows.map((r, i) => (
          <li key={r.uid} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold capitalize text-ink-900">
                {noun} {i + 1}
              </p>
              <RowTools
                index={i}
                count={rows.length}
                minCount={f.required ? 1 : 0}
                noun={noun}
                onMove={(d) => onChange(swap(rows, i, d))}
                onRemove={() => onChange(rows.filter((x) => x.uid !== r.uid))}
              />
            </div>
            {f.kind === "iconList" ? (
              <div className="mt-2 grid grid-cols-[96px_1fr] gap-3">
                <div>
                  <span className="text-xs font-medium text-slate-500">{noun === "card" ? "Icon" : "Image"}</span>
                  <ImageUpload
                    name={`${uploadName}-${r.uid}`}
                    defaultValue={r.icon}
                    aspect="aspect-square"
                    contain
                    onChange={(url) => update(r.uid, { icon: url })}
                    onUploadingChange={onUploading}
                  />
                </div>
                <FieldLabel label={textLabel} required>
                  {f.max <= 100 ? (
                    <input value={r.text} maxLength={f.max} onChange={(e) => update(r.uid, { text: e.target.value })} className={inputClass} />
                  ) : (
                    <textarea rows={5} value={r.text} maxLength={f.max} onChange={(e) => update(r.uid, { text: e.target.value })} className={inputClass} />
                  )}
                </FieldLabel>
              </div>
            ) : f.kind === "groupList" ? (
              <div className="mt-2 space-y-3">
                <FieldLabel label="Title" required>
                  <input value={r.title ?? ""} maxLength={80} onChange={(e) => update(r.uid, { title: e.target.value })} className={inputClass} />
                </FieldLabel>
                <FieldLabel label="Points" required hint={`${lines(r.items ?? "").length} listed · one per line`}>
                  <textarea rows={5} value={r.items ?? ""} onChange={(e) => update(r.uid, { items: e.target.value })} className={inputClass} />
                </FieldLabel>
              </div>
            ) : (
              <div className="mt-2 space-y-3">
                <FieldLabel label="Text" required>
                  <textarea rows={3} value={r.text} maxLength={f.max} onChange={(e) => update(r.uid, { text: e.target.value })} className={inputClass} />
                </FieldLabel>
                <FieldLabel label="Date label" hint="Optional, e.g. Q3 2025">
                  <input value={r.when ?? ""} maxLength={30} onChange={(e) => update(r.uid, { when: e.target.value })} className={inputClass} />
                </FieldLabel>
              </div>
            )}
          </li>
        ))}
      </ul>
      {rows.length < max && (
        <button type="button" onClick={() => onChange([...rows, newRow()])} className={`${secondaryButton} mt-4`}>
          <Plus className="h-4 w-4" /> Add {noun}
        </button>
      )}
    </div>
  );
}
