"use client";

import { useEffect, useRef, useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check, FolderPlus, Loader2, Pencil, Plus, Tags, Trash2, TriangleAlert, X } from "lucide-react";
import type { Category } from "@/data/products";
import { addCategory, editCategory, removeCategory } from "@/app/admin/actions";
import { FieldLabel, Notice, inputClass, primaryButton, secondaryButton } from "./ui";

type Listed = Category & { count: number };

const noopSubscribe = () => () => {};

/**
 * "Categories" popup. With `categories` it lists them (product counts, edit,
 * delete) plus an add form; without, it is a quick "new category" form used
 * from the product form (`onCreated` selects the result).
 */
export default function CategoryManager({
  categories,
  onCreated,
  trigger = "button",
}: {
  categories?: Listed[];
  onCreated?: (category: Category) => void;
  trigger?: "button" | "link";
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Listed | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const manage = Boolean(categories);
  const busy = pending || deleting !== null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      // The delete confirmation on top handles its own Escape.
      if (e.key !== "Escape" || busy) return;
      if (editing) setEditing(null);
      else setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, busy, editing]);

  useEffect(() => {
    if (open && !manage) nameRef.current?.focus();
  }, [open, manage]);

  function show() {
    setError("");
    setNotice("");
    setEditing(null);
    setOpen(true);
  }

  function close() {
    if (!busy) setOpen(false);
  }

  function onAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // The popup is portalled, but React still bubbles events through the
    // component tree: without this, adding a category from the product form
    // would also submit (and save) the product form around it.
    e.stopPropagation();
    const data = new FormData(e.currentTarget);
    setError("");
    setNotice("");
    startTransition(async () => {
      const result = await addCategory(data);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      formRef.current?.reset();
      onCreated?.(result.category);
      if (manage) {
        setNotice(`"${result.category.title}" added. You can now choose it when adding products.`);
        nameRef.current?.focus();
      } else {
        setOpen(false);
      }
    });
  }

  function onEdit(slug: string, e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    e.stopPropagation();
    const data = new FormData(e.currentTarget);
    setError("");
    setNotice("");
    startTransition(async () => {
      const result = await editCategory(slug, data);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setEditing(null);
      setNotice(`"${result.category.title}" saved.`);
    });
  }

  return (
    <>
      {trigger === "button" ? (
        <button type="button" onClick={show} className={secondaryButton}>
          <Tags className="h-4 w-4" /> Categories
        </button>
      ) : (
        <button
          type="button"
          onClick={show}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
        >
          <Plus className="h-3.5 w-3.5" /> New category
        </button>
      )}

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-100 flex items-end justify-center p-4 sm:items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <button
                  type="button"
                  aria-label="Close"
                  tabIndex={-1}
                  onClick={close}
                  className="absolute inset-0 bg-ink-950/50"
                />
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="categories-title"
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/5"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                        {manage ? <Tags className="h-4.5 w-4.5" /> : <FolderPlus className="h-4.5 w-4.5" />}
                      </span>
                      <h2 id="categories-title" className="font-display text-lg font-semibold text-ink-900">
                        {manage ? "Product categories" : "New category"}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={close}
                      aria-label="Close"
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="overflow-y-auto overscroll-contain">
                    {(error || notice) && (
                      <div className="px-6 pt-4">
                        {error ? <Notice tone="red">{error}</Notice> : <Notice>{notice}</Notice>}
                      </div>
                    )}

                    {manage && (
                      <ul className="divide-y divide-slate-100 border-b border-slate-100">
                        {categories!.map((c) =>
                          editing === c.slug ? (
                            <li key={c.slug} className="bg-slate-50/70 px-6 py-4">
                              <form onSubmit={(e) => onEdit(c.slug, e)} className="space-y-3">
                                <FieldLabel label="Category name" required>
                                  <input
                                    name="title"
                                    required
                                    maxLength={80}
                                    defaultValue={c.title}
                                    autoFocus
                                    className={inputClass}
                                  />
                                </FieldLabel>
                                <FieldLabel label="Short description">
                                  <textarea
                                    name="blurb"
                                    rows={2}
                                    maxLength={300}
                                    defaultValue={c.blurb}
                                    className={inputClass}
                                  />
                                </FieldLabel>
                                <div className="flex flex-wrap gap-2">
                                  <button type="submit" disabled={pending} className={primaryButton}>
                                    {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditing(null)}
                                    disabled={pending}
                                    className={secondaryButton}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </li>
                          ) : (
                            <li key={c.slug} className="flex items-center gap-2 px-6 py-3">
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-ink-900">{c.title}</p>
                                <p className="text-xs text-slate-500">
                                  {c.count} product{c.count === 1 ? "" : "s"}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setError("");
                                  setNotice("");
                                  setEditing(c.slug);
                                }}
                                disabled={busy}
                                title={`Edit ${c.title}`}
                                aria-label={`Edit ${c.title}`}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-700 disabled:opacity-40"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setError("");
                                  setNotice("");
                                  setDeleting(c);
                                }}
                                disabled={busy || categories!.length < 2}
                                title={categories!.length < 2 ? "At least one category is needed" : `Delete ${c.title}`}
                                aria-label={`Delete ${c.title}`}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </li>
                          ),
                        )}
                      </ul>
                    )}

                    <form ref={formRef} onSubmit={onAdd} className="space-y-4 px-6 py-5">
                      {manage && <p className="text-sm font-semibold text-ink-900">Add a category</p>}
                      <FieldLabel label="Category name" required>
                        <input
                          ref={nameRef}
                          name="title"
                          required
                          maxLength={80}
                          placeholder="e.g. Hydraulic Components"
                          className={inputClass}
                        />
                      </FieldLabel>
                      <FieldLabel label="Short description" hint="Shown under the category heading on the Products page.">
                        <textarea name="blurb" rows={2} maxLength={300} className={inputClass} />
                      </FieldLabel>
                      <div className="flex flex-wrap gap-2.5">
                        <button type="submit" disabled={pending} className={primaryButton}>
                          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                          Add category
                        </button>
                        <button type="button" onClick={close} className={secondaryButton}>
                          {manage ? "Done" : "Cancel"}
                        </button>
                      </div>
                    </form>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      {mounted && manage && (
        <DeleteCategoryDialog
          category={deleting}
          others={(categories ?? []).filter((c) => c.slug !== deleting?.slug)}
          onClose={() => setDeleting(null)}
          onDeleted={(msg) => {
            setDeleting(null);
            setEditing(null);
            setNotice(msg);
          }}
        />
      )}
    </>
  );
}

/** Confirmation for deleting a category; asks where its products should go. */
function DeleteCategoryDialog({
  category,
  others,
  onClose,
  onDeleted,
}: {
  category: Listed | null;
  others: Listed[];
  onClose: () => void;
  onDeleted: (message: string) => void;
}) {
  const [moveTo, setMoveTo] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const open = category !== null;
  const needsMove = (category?.count ?? 0) > 0;

  // Reset the form each time a different category is chosen for deletion.
  const [forSlug, setForSlug] = useState<string | null>(null);
  if ((category?.slug ?? null) !== forSlug) {
    setForSlug(category?.slug ?? null);
    setMoveTo("");
    setError("");
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !pending && onClose();
    window.addEventListener("keydown", onKey);
    cancelRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, pending, onClose]);

  function confirm() {
    if (!category) return;
    if (needsMove && !moveTo) {
      setError("Choose where to move its products first.");
      return;
    }
    setError("");
    startTransition(async () => {
      const result = await removeCategory(category.slug, needsMove ? moveTo : undefined);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const target = others.find((o) => o.slug === moveTo);
      onDeleted(
        needsMove && target
          ? `"${category.title}" deleted. Its ${category.count} product${category.count === 1 ? " was" : "s were"} moved to "${target.title}".`
          : `"${category.title}" deleted.`,
      );
    });
  }

  return createPortal(
    <AnimatePresence>
      {open && category && (
        <motion.div
          className="fixed inset-0 z-110 flex items-end justify-center p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <button
            type="button"
            aria-label="Cancel"
            tabIndex={-1}
            onClick={() => !pending && onClose()}
            className="absolute inset-0 bg-ink-950/40"
          />
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-900/5"
          >
            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                <TriangleAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="delete-category-title" className="font-display text-lg font-semibold text-ink-900">
                  Delete this category?
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  <strong className="text-ink-900">{category.title}</strong> will be removed.
                  {needsMove
                    ? ` It has ${category.count} product${category.count === 1 ? "" : "s"}, which will be moved to the category you choose.`
                    : " It has no products."}
                </p>
                {needsMove && (
                  <label className="mt-4 block">
                    <span className="text-sm font-medium text-ink-900">
                      Move its products to <span className="text-brand-600">*</span>
                    </span>
                    <select value={moveTo} onChange={(e) => setMoveTo(e.target.value)} className={inputClass}>
                      <option value="" disabled>
                        Choose a category
                      </option>
                      {others.map((o) => (
                        <option key={o.slug} value={o.slug}>
                          {o.title}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            </div>
            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                ref={cancelRef}
                type="button"
                onClick={onClose}
                disabled={pending}
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-inset ring-slate-200 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirm}
                disabled={pending || (needsMove && !moveTo)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 active:scale-[0.98] disabled:opacity-50"
              >
                {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                {pending ? "Deleting…" : needsMove ? "Move products & delete" : "Delete"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
