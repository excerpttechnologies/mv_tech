"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Loader2, X } from "lucide-react";
import { readApiResult } from "@/lib/api-result";

type QuoteContextValue = {
  openQuote: (productName?: string) => void;
  closeQuote: () => void;
};

const QuoteContext = createContext<QuoteContextValue | null>(null);

export function useQuote() {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error("useQuote must be used inside <QuoteProvider>");
  return ctx;
}

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [product, setProduct] = useState<string>("");
  // Incremented on every open so the modal remounts with fresh form state.
  const [session, setSession] = useState(0);

  const openQuote = useCallback((productName?: string) => {
    setProduct(productName ?? "");
    setSession((s) => s + 1);
    setOpen(true);
  }, []);
  const closeQuote = useCallback(() => setOpen(false), []);

  const value = useMemo(() => ({ openQuote, closeQuote }), [openQuote, closeQuote]);

  return (
    <QuoteContext.Provider value={value}>
      {children}
      <QuoteModal key={session} open={open} product={product} onClose={closeQuote} />
    </QuoteContext.Provider>
  );
}

type Status = "idle" | "sending" | "sent" | "error";

function QuoteModal({
  open,
  product,
  onClose,
}: {
  open: boolean;
  product: string;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, type: "quote" }),
      });
      const result = await readApiResult(res);
      if (!result.ok) throw new Error(result.error);
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-title"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-lg overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            <div className="relative bg-ink-900 px-6 py-6 text-white sm:px-8">
              <div className="absolute inset-0 grid-bg opacity-40" />
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-600/40 blur-3xl" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-brand-400">Request a quotation</p>
                  <h2 id="quote-title" className="heading-md mt-2">
                    Please fill this form to get a quotation
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="rounded-full border border-white/20 p-2 transition-colors hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="px-6 py-6 sm:px-8">
              {status === "sent" ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-14 w-14 text-brand-600" />
                  <h3 className="heading-md mt-4 text-ink-900">Thank you!</h3>
                  <p className="mt-2 text-slate-600">
                    Your request has been received. Our team will get back to you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
                  <Field label="Your Name" name="name" required autoComplete="name" />
                  <Field
                    label="Your Mobile Number"
                    name="mobile"
                    type="tel"
                    required
                    autoComplete="tel"
                  />
                  <Field
                    label="Your Email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                  />
                  <Field label="Subject" name="subject" required />
                  <div className="sm:col-span-2">
                    <Field
                      label="Product"
                      name="product_name"
                      defaultValue={product}
                      readOnly={Boolean(product)}
                      placeholder="Which product are you interested in?"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Message
                      <textarea
                        name="message"
                        rows={3}
                        placeholder="Message Here"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-normal normal-case tracking-normal text-ink-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
                      />
                    </label>
                  </div>
                  {/* Honeypot: bots fill this, humans never see it */}
                  <input
                    type="text"
                    name="company_website"
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                  />
                  {status === "error" && (
                    <p className="text-sm text-red-600 sm:col-span-2">{error}</p>
                  )}
                  <div className="flex items-center gap-3 sm:col-span-2">
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                    >
                      {status === "sending" && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      Send
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
                    >
                      Close
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Field({
  label,
  name,
  type = "text",
  required,
  className = "",
  ...rest
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  className?: string;
} & Omit<React.ComponentProps<"input">, "name" | "type" | "required">) {
  return (
    <label className={`block text-xs font-semibold uppercase tracking-wider text-slate-500 ${className}`}>
      {label}
      {required && <span className="text-brand-600"> *</span>}
      <input
        name={name}
        type={type}
        required={required}
        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-normal normal-case tracking-normal text-ink-900 outline-none transition read-only:text-slate-500 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
        {...rest}
      />
    </label>
  );
}
