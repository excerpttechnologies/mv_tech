"use client";

import { useActionState, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { Loader2, Reply, Send, X } from "lucide-react";
import { replyToEnquiry } from "@/app/admin/actions";
import { Notice } from "./ui";

/** Inline reply box on an enquiry: sends an email to the customer from the admin panel. */
export default function ReplyForm({ id, name, email }: { id: string; name: string; email: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(replyToEnquiry.bind(null, id), undefined);
  const [pending, startTransition] = useTransition();
  const textRef = useRef<HTMLTextAreaElement>(null);
  const [sentCount, setSentCount] = useState(0);

  // Close and clear the box once a reply has gone out.
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    if (state?.ok) {
      setOpen(false);
      setSentCount((n) => n + 1);
    }
  }

  useEffect(() => {
    if (open) textRef.current?.focus();
  }, [open]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }

  if (!open) {
    return (
      <>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
        >
          <Reply className="h-3.5 w-3.5" /> Reply
        </button>
        {sentCount > 0 && (
          <span role="status" className="text-xs font-medium text-brand-700">
            Reply sent to {email}
          </span>
        )}
      </>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-2 w-full rounded-2xl border border-brand-200 bg-brand-50/40 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Reply to <span className="font-medium text-ink-900">{name}</span> &lt;{email}&gt;
        </p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close reply"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <textarea
        ref={textRef}
        name="message"
        required
        rows={5}
        maxLength={5000}
        defaultValue={state?.draft}
        placeholder="Write your reply…"
        className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
      />
      {state?.error && (
        <div className="mt-3">
          <Notice tone="red">{state.error}</Notice>
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          Send reply
        </button>
        <span className="text-xs text-slate-500">
          “Dear {name}”, the company signature and their original message are added automatically.
        </span>
      </div>
    </form>
  );
}
