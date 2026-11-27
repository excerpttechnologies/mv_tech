import type { Metadata } from "next";
import Link from "next/link";
import { CornerDownRight, Mail, MailOpen, Phone, Trash2 } from "lucide-react";
import { listEnquiries } from "@/lib/enquiries";
import { markEnquiry, removeEnquiry } from "@/app/admin/actions";
import ActionButton from "@/components/admin/ActionButton";
import ReplyForm from "@/components/admin/ReplyForm";
import { isMailConfigured } from "@/lib/mail";
import { Badge, Card, EmptyState, Notice, PageHeader, formatDate } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Enquiries" };

const filters = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "unreplied", label: "Awaiting reply" },
  { key: "contact", label: "Contact form" },
  { key: "quote", label: "Quote requests" },
] as const;
type Filter = (typeof filters)[number]["key"];

export default async function AdminEnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  const { filter: raw } = await searchParams;
  const filter: Filter = filters.some((f) => f.key === raw) ? (raw as Filter) : "all";
  const enquiries = await listEnquiries(filter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enquiries"
        text="Messages from the contact form and “Get a quote” requests on the website."
      />

      {!isMailConfigured() && (
        <Notice tone="red">
          Email is not set up, so replies and notification emails cannot be sent. Add the SMTP settings to
          your .env file and restart the server.
        </Notice>
      )}

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/admin/enquiries" : `/admin/enquiries?filter=${f.key}`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              filter === f.key
                ? "bg-ink-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {enquiries.length === 0 ? (
        <EmptyState
          title={filter === "unread" ? "You're all caught up" : "No enquiries yet"}
          text="New messages from the website will appear here."
        />
      ) : (
        <div className="space-y-4">
          {enquiries.map((e) => (
            <Card
              key={e.id}
              className={`scroll-mt-24 p-5 sm:p-6 ${e.read ? "" : "border-l-4 border-l-brand-500"}`}
            >
              <article id={e.id}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className={`font-display text-lg ${e.read ? "font-medium" : "font-semibold"} text-ink-900`}>
                        {e.subject || "(no subject)"}
                      </h2>
                      <Badge tone={e.type === "quote" ? "amber" : "blue"}>
                        {e.type === "quote" ? "Quote request" : "Contact form"}
                      </Badge>
                      {!e.read && <Badge tone="green">New</Badge>}
                      {e.replies.length > 0 && <Badge>Replied</Badge>}
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      <span className="font-medium text-ink-900">{e.name}</span>
                      {" · "}
                      <a href={`mailto:${e.email}`} className="hover:text-brand-700">
                        {e.email}
                      </a>
                      {e.phone && (
                        <>
                          {" · "}
                          <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className="hover:text-brand-700">
                            {e.phone}
                          </a>
                        </>
                      )}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">{formatDate(e.createdAt)}</span>
                </div>

                {e.product && (
                  <p className="mt-3 text-sm">
                    <span className="text-slate-500">Product: </span>
                    <span className="font-medium text-ink-900">{e.product}</span>
                  </p>
                )}
                {e.message && (
                  <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                    {e.message}
                  </p>
                )}

                {e.replies.length > 0 && (
                  <ul className="mt-4 space-y-3">
                    {e.replies.map((r, i) => (
                      <li key={i} className="flex gap-3">
                        <CornerDownRight className="mt-3 h-4 w-4 shrink-0 text-brand-600" />
                        <div className="min-w-0 flex-1 rounded-xl border border-brand-100 bg-brand-50/50 p-4">
                          <p className="text-xs text-slate-500">
                            Replied by <span className="font-medium text-ink-900">{r.sentBy}</span> ·{" "}
                            {formatDate(r.sentAt)}
                          </p>
                          <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                            {r.message}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <ReplyForm id={e.id} name={e.name} email={e.email} />
                  {e.phone && (
                    <a
                      href={`tel:${e.phone.replace(/[^\d+]/g, "")}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call
                    </a>
                  )}
                  <ActionButton
                    action={markEnquiry.bind(null, e.id, !e.read)}
                    className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300"
                  >
                    {e.read ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                    {e.read ? "Mark as unread" : "Mark as read"}
                  </ActionButton>
                  <ActionButton
                    action={removeEnquiry.bind(null, e.id)}
                    confirm={{
                      title: "Delete this enquiry?",
                      message: (
                        <>
                          The message from <strong className="text-ink-900">{e.name}</strong>
                          {e.replies.length > 0 ? " and your replies" : ""} will be permanently deleted.
                        </>
                      ),
                    }}
                    className="rounded-full px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </ActionButton>
                </div>
              </article>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
