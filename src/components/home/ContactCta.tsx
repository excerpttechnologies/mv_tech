import { Mail, MapPin, Phone } from "lucide-react";
import { getContactInfo } from "@/lib/settings";
import Reveal from "@/components/ui/Reveal";
import ContactForm from "@/components/forms/ContactForm";

export default async function ContactCta() {
  const contact = await getContactInfo();
  return (
    <section className="section relative overflow-hidden bg-ink-950 text-white">
      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className="pointer-events-none absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-brand-600/25 blur-[140px]" />
      <div className="container-x relative grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Reveal>
            <p className="eyebrow text-brand-400">Get in touch</p>
            <h2 className="heading-lg mt-4">Let&apos;s build your next critical component</h2>
            <p className="mt-5 text-slate-300">
              Need any consultations? Contact us and our team will respond promptly.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="mt-10 space-y-6">
            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10">
                <Phone className="h-5 w-5 text-brand-400" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Phone</p>
                <a href={contact.phones[0]?.href} className="mt-1 block font-medium hover:text-brand-400">
                  {contact.phones[0]?.label}
                </a>
                <a href={(contact.phones[1] ?? contact.phones[0])?.href} className="block text-sm text-slate-300 hover:text-brand-400">
                  {contact.phoneNote}
                </a>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10">
                <Mail className="h-5 w-5 text-brand-400" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Email</p>
                {contact.emails.map((e) => (
                  <a key={e} href={`mailto:${e}`} className="mt-1 block font-medium hover:text-brand-400">
                    {e}
                  </a>
                ))}
              </div>
            </div>
            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10">
                <MapPin className="h-5 w-5 text-brand-400" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Address</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">
                  {contact.address.line1}
                  <br />
                  {contact.address.line2}
                  <br />
                  {contact.address.city}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.15} className="lg:col-span-3">
          <ContactForm compact />
        </Reveal>
      </div>
    </section>
  );
}
