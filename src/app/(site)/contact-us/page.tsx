import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/data/site";
import { getContactInfo } from "@/lib/settings";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/ui/Reveal";
import ContactForm from "@/components/forms/ContactForm";

export async function generateMetadata(): Promise<Metadata> {
  const contact = await getContactInfo();
  return {
    title: "Contact Us",
    description: `Contact ${site.name}, ${contact.address.full}. Phone ${contact.phones[0]?.label ?? ""}, email ${contact.emails[0] ?? ""}.`,
  };
}

export default async function ContactPage() {
  const contact = await getContactInfo();
  return (
    <>
      <PageHero
        eyebrow="Contact Us"
        title="Get in touch"
        text="Need any consultations? Contact us and our team will respond promptly."
        crumbs={[{ label: "Contact Us" }]}
        image="/images/facilities/4.jpg"
      />

      <section className="section bg-white">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <span className="eyebrow">Our Contact Details</span>
              <h2 className="heading-lg mt-4 text-ink-900">We&apos;d love to hear from you</h2>
            </Reveal>
            <div className="mt-8 space-y-4">
              {[
                {
                  icon: Phone,
                  title: "Phone Number",
                  body: (
                    <>
                      <a href={contact.phones[0]?.href} className="block hover:text-brand-700">
                        {contact.phones[0]?.label}
                      </a>
                      <a href={(contact.phones[1] ?? contact.phones[0])?.href} className="block hover:text-brand-700">
                        {contact.phoneNote}
                      </a>
                    </>
                  ),
                },
                {
                  icon: Mail,
                  title: "Email Address",
                  body: contact.emails.map((e) => (
                    <a key={e} href={`mailto:${e}`} className="block hover:text-brand-700">
                      {e}
                    </a>
                  )),
                },
                {
                  icon: MapPin,
                  title: "Location",
                  body: (
                    <>
                      {contact.address.line1}
                      <br />
                      {contact.address.line2}
                      <br />
                      {contact.address.city}
                    </>
                  ),
                },
              ].map(({ icon: Icon, title, body }, i) => (
                <Reveal key={title} delay={0.08 * (i + 1)}>
                  <div className="flex gap-4 rounded-2xl border border-slate-200 p-5 transition hover:border-brand-300">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-display font-semibold text-ink-900">{title}</p>
                      <div className="mt-1 text-sm leading-relaxed text-slate-600">{body}</div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal delay={0.15} className="lg:col-span-7">
            <ContactForm />
          </Reveal>
        </div>
      </section>

      {contact.mapEmbed && (
        <section className="relative h-[420px] w-full bg-slate-100">
          <iframe
            title="M.V.TECHNICS location on Google Maps"
            src={contact.mapEmbed}
            className="h-full w-full border-0 grayscale-[30%]"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      )}
    </>
  );
}
