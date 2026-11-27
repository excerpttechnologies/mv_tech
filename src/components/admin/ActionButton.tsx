"use client";

import { useEffect, useRef, useState, useSyncExternalStore, useTransition, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Loader2, TriangleAlert } from "lucide-react";

type Confirm = {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
};

/**
 * Runs a (bound) server action on click. With `confirm`, it first asks in a
 * modal dialog (used for every delete in the admin panel).
 */
export default function ActionButton({
  action,
  confirm,
  children,
  className = "",
  title,
  redirectTo,
  switchOn,
}: {
  action: () => Promise<void>;
  confirm?: Confirm;
  children: ReactNode;
  className?: string;
  title?: string;
  /** Page to open after the action succeeds (e.g. back to the list after deleting). */
  redirectTo?: string;
  /** Render as an on/off switch for assistive tech (role="switch"). */
  switchOn?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");

  const run = () =>
    startTransition(async () => {
      setError("");
      try {
        await action();
        setAsking(false);
        if (redirectTo) router.push(redirectTo);
      } catch {
        setError("That didn't work. Please try again.");
      }
    });

  return (
    <>
      <button
        type="button"
        title={title}
        aria-label={title}
        role={switchOn === undefined ? undefined : "switch"}
        aria-checked={switchOn}
        disabled={pending}
        onClick={() => (confirm ? setAsking(true) : run())}
        className={`inline-flex items-center justify-center gap-1.5 disabled:opacity-50 ${className}`}
      >
        {pending && !confirm ? <Loader2 className="h-4 w-4 animate-spin" /> : children}
      </button>
      {confirm && (
        <ConfirmDialog
          open={asking}
          pending={pending}
          error={error}
          onCancel={() => !pending && setAsking(false)}
          onConfirm={run}
          {...confirm}
        />
      )}
    </>
  );
}

const noopSubscribe = () => () => {};

function ConfirmDialog({
  open,
  pending,
  error,
  title,
  message,
  confirmLabel = "Delete",
  onCancel,
  onConfirm,
}: Confirm & {
  open: boolean;
  pending: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  // True only in the browser (after hydration), so the portal never renders on the server.
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    const prev = document.activeElement as HTMLElement | null;
    // Safe default: focus lands on Cancel, not on Delete.
    cancelRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onCancel]);

  if (!mounted) return null;

  // Portal to <body> so animated/transformed page containers can't trap the fixed overlay.
  return createPortal(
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
            aria-label="Cancel"
            tabIndex={-1}
            onClick={onCancel}
            className="absolute inset-0 bg-ink-950/50"
          />
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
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
              <div className="min-w-0">
                <h2 id="confirm-title" className="font-display text-lg font-semibold text-ink-900">
                  {title}
                </h2>
                <div id="confirm-message" className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {message}
                </div>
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
                onClick={onCancel}
                disabled={pending}
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-inset ring-slate-200 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={pending}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 active:scale-[0.98] disabled:opacity-70"
              >
                {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                {pending ? "Deleting…" : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
