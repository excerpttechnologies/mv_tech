"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { Machine, MachineGroup, MachineryTexts } from "@/lib/machinery";
import { saveMachineGroups, saveMachineryTexts, saveMachines } from "@/app/admin/actions";
import ImageUpload from "./ImageUpload";
import { SaveBar, Section, lines, useSaver } from "./HomeEditors";
import { FieldLabel, inputClass, secondaryButton } from "./ui";

const MAX_MACHINES = 80; // keep in sync with saveMachines

/** Up / down / remove buttons for a list row. */
export function RowTools({
  index,
  count,
  onMove,
  onRemove,
  noun,
  minCount = 1,
}: {
  index: number;
  count: number;
  onMove: (d: -1 | 1) => void;
  onRemove: () => void;
  noun: string;
  minCount?: number;
}) {
  const btn = "rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-ink-900 disabled:opacity-30";
  return (
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label={`Move ${noun} up`} title="Move up" className={btn}>
        <ArrowUp className="h-4 w-4" />
      </button>
      <button type="button" onClick={() => onMove(1)} disabled={index === count - 1} aria-label={`Move ${noun} down`} title="Move down" className={btn}>
        <ArrowDown className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onRemove}
        disabled={count <= minCount}
        aria-label={`Remove ${noun}`}
        title="Remove"
        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function swap<T>(list: T[], i: number, d: -1 | 1) {
  const next = [...list];
  [next[i], next[i + d]] = [next[i + d], next[i]];
  return next;
}

/* ---------------- Texts & banner ---------------- */

export function MachineryTextsEditor({ initial }: { initial: MachineryTexts }) {
  const [t, setT] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const { pending, status, run } = useSaver();
  const set = (k: keyof MachineryTexts) => (e: { target: { value: string } }) => setT((v) => ({ ...v, [k]: e.target.value }));

  return (
    <Section id="texts" title="Texts & banner" text="The heading of the home page section, and the banner at the top of the Machinery page.">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Home page section</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <FieldLabel label="Small label">
          <input value={t.homeEyebrow} maxLength={40} onChange={set("homeEyebrow")} className={inputClass} />
        </FieldLabel>
        <FieldLabel label="Title" required className="sm:col-span-2">
          <input value={t.homeTitle} maxLength={140} onChange={set("homeTitle")} className={inputClass} />
        </FieldLabel>
        <FieldLabel label="Text" className="sm:col-span-3">
          <textarea rows={2} value={t.homeText} maxLength={400} onChange={set("homeText")} className={inputClass} />
        </FieldLabel>
      </div>
      <p className="pt-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Machinery page banner</p>
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <FieldLabel label="Page title" required>
            <input value={t.pageTitle} maxLength={80} onChange={set("pageTitle")} className={inputClass} />
          </FieldLabel>
          <FieldLabel label="Banner text">
            <textarea rows={3} value={t.pageText} maxLength={500} onChange={set("pageText")} className={inputClass} />
          </FieldLabel>
        </div>
        <div className="lg:col-span-2">
          <span className="text-sm font-medium text-ink-900">
            Banner image <span className="text-brand-600">*</span>
          </span>
          <ImageUpload
            name="machinery-banner"
            defaultValue={t.pageImage}
            aspect="aspect-video"
            onChange={(url) => setT((v) => ({ ...v, pageImage: url }))}
            onUploadingChange={setUploading}
          />
        </div>
      </div>
      <SaveBar
        pending={pending}
        status={status}
        disabled={uploading}
        onSave={() => run(() => saveMachineryTexts(t), "Texts saved. The home page and Machinery page have been updated.")}
      />
    </Section>
  );
}

/* ---------------- Machines ---------------- */

type EditMachine = Machine & { uid: number };

export function MachinesEditor({ initial }: { initial: Machine[] }) {
  const nextId = useRef(initial.length);
  const [list, setList] = useState<EditMachine[]>(() => initial.map((m, i) => ({ ...m, uid: i })));
  const [uploading, setUploading] = useState(0);
  const { pending, status, run } = useSaver();
  const update = (uid: number, patch: Partial<Machine>) =>
    setList((l) => l.map((m) => (m.uid === uid ? { ...m, ...patch } : m)));

  return (
    <Section
      id="machines"
      title="Machine register"
      text="Every machine with its make, code, capacity and purpose. The home page shows them as a 2-row sliding gallery and the Machinery page as a full table. A photo is optional."
    >
      <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {list.map((m, i) => (
          <li key={m.uid} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink-900">
                {i + 1}. <span className="font-normal text-slate-500">{m.code || "No code"}</span>
              </p>
              <RowTools
                index={i}
                count={list.length}
                noun="machine"
                onMove={(d) => setList((l) => swap(l, i, d))}
                onRemove={() => setList((l) => l.filter((x) => x.uid !== m.uid))}
              />
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-[9rem_1fr]">
              <div>
                <ImageUpload
                  name={`machine-${m.uid}`}
                  defaultValue={m.image}
                  aspect="aspect-[4/3]"
                  onChange={(url) => update(m.uid, { image: url })}
                  onUploadingChange={(u) => setUploading((n) => n + (u ? 1 : -1))}
                />
                {m.image && (
                  <button type="button" onClick={() => update(m.uid, { image: "" })} className="mt-1 text-xs font-semibold text-slate-500 hover:text-red-600">
                    Remove photo
                  </button>
                )}
              </div>
              <div className="space-y-3">
                <FieldLabel label="Machine description" required>
                  <input value={m.name} maxLength={80} onChange={(e) => update(m.uid, { name: e.target.value })} className={inputClass} />
                </FieldLabel>
                <div className="grid grid-cols-2 gap-3">
                  <FieldLabel label="Make">
                    <input value={m.make ?? ""} maxLength={80} onChange={(e) => update(m.uid, { make: e.target.value })} className={inputClass} />
                  </FieldLabel>
                  <FieldLabel label="Code">
                    <input value={m.code ?? ""} maxLength={40} onChange={(e) => update(m.uid, { code: e.target.value })} placeholder="MVT/CNC-01" className={inputClass} />
                  </FieldLabel>
                </div>
              </div>
            </div>
            <div className="mt-3 space-y-3">
              <FieldLabel label="Range / capacity">
                <input value={m.capacity ?? ""} maxLength={200} onChange={(e) => update(m.uid, { capacity: e.target.value })} className={inputClass} />
              </FieldLabel>
              <FieldLabel label="Purpose / remarks">
                <textarea rows={2} value={m.purpose ?? ""} maxLength={300} onChange={(e) => update(m.uid, { purpose: e.target.value })} className={inputClass} />
              </FieldLabel>
            </div>
          </li>
        ))}
      </ul>
      {list.length < MAX_MACHINES && (
        <button
          type="button"
          onClick={() => setList((l) => [...l, { uid: nextId.current++, name: "", image: "", make: "", code: "", capacity: "", purpose: "" }])}
          className={secondaryButton}
        >
          <Plus className="h-4 w-4" /> Add machine
        </button>
      )}
      <SaveBar
        pending={pending}
        status={status}
        disabled={uploading > 0}
        onSave={() =>
          run(
            () => saveMachines(list.map(({ uid, ...m }) => { void uid; return m; })),
            "Machines saved. The home page and Machinery page have been updated.",
          )
        }
      />
    </Section>
  );
}

/* ---------------- Equipment list ---------------- */

type EditGroup = { uid: number; group: string; items: string };

export function MachineGroupsEditor({ initial }: { initial: MachineGroup[] }) {
  const nextId = useRef(initial.length);
  const [groups, setGroups] = useState<EditGroup[]>(() =>
    initial.map((g, i) => ({ uid: i, group: g.group, items: g.items.join("\n") })),
  );
  const { pending, status, run } = useSaver();
  const update = (uid: number, patch: Partial<EditGroup>) =>
    setGroups((l) => l.map((g) => (g.uid === uid ? { ...g, ...patch } : g)));

  return (
    <Section
      id="groups"
      title="Complete equipment list"
      text="The grouped machine list on the Machinery page. One machine per line. Remove every group to hide this section."
    >
      <ul className="grid gap-4 md:grid-cols-2">
        {groups.map((g, i) => (
          <li key={g.uid} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink-900">Group {i + 1}</p>
              <RowTools
                index={i}
                count={groups.length}
                minCount={0}
                noun="group"
                onMove={(d) => setGroups((l) => swap(l, i, d))}
                onRemove={() => setGroups((l) => l.filter((x) => x.uid !== g.uid))}
              />
            </div>
            <div className="mt-2 space-y-3">
              <FieldLabel label="Group name" required>
                <input value={g.group} maxLength={60} onChange={(e) => update(g.uid, { group: e.target.value })} placeholder="e.g. Grinding" className={inputClass} />
              </FieldLabel>
              <FieldLabel label="Machines" hint={`${lines(g.items).length} listed · one per line`}>
                <textarea rows={7} value={g.items} onChange={(e) => update(g.uid, { items: e.target.value })} className={inputClass} />
              </FieldLabel>
            </div>
          </li>
        ))}
      </ul>
      {groups.length < 20 && (
        <button
          type="button"
          onClick={() => setGroups((l) => [...l, { uid: nextId.current++, group: "", items: "" }])}
          className={secondaryButton}
        >
          <Plus className="h-4 w-4" /> Add group
        </button>
      )}
      <SaveBar
        pending={pending}
        status={status}
        onSave={() =>
          run(
            () => saveMachineGroups(groups.map((g) => ({ group: g.group, items: lines(g.items) }))),
            "Equipment list saved. The Machinery page has been updated.",
          )
        }
      />
    </Section>
  );
}
