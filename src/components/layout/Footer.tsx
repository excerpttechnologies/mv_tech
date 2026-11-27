import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { quickLinks, site } from "@/data/site";
import { byCategory, type Category, type Product } from "@/data/products";
import type { ContactInfo } from "@/lib/settings";

export default function Footer({
  products,
  categories,
  contact,
  innovationEnabled,
  industryEnabled,
  careerEnabled,
}: {
  products: Product[];
  categories: Category[];
  contact: ContactInfo;
  innovationEnabled: boolean;
  industryEnabled: boolean;
  careerEnabled: boolean;
}) {
  // Valve Components as before; otherwise the first category that has products.
  const withProducts = categories.filter(
    (c) => byCategory(products, c.slug).length > 0,
  );
  const footerCategory =
    withProducts.find((c) => c.slug === "valve") ?? withProducts[0];

  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-ink-950 text-slate-300">
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-brand-600/20 blur-[140px]" />

      <div className="container-x relative pt-16 pb-10">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-3">
              <Image
                src="/images/logo.png"
                alt=""
                width={44}
                height={50}
                className="h-11 w-auto"
              />
              <span className="font-display text-xl font-bold tracking-tight text-white">
                M.V.<span className="text-brand-400">TECHNICS</span>
              </span>
            </Link>

            <p className="mt-6 text-sm leading-relaxed text-slate-400">
              {site.footerBlurb}
            </p>

            <div className="mt-6 flex items-center gap-4">
              <Image
                src="/images/20th-anniversery.png"
                alt="M.V.TECHNICS 20th Anniversary"
                width={72}
                height={72}
                className="h-18 w-18 rounded-full bg-white/5 p-1"
              />
              <Image
                src="/images/iaf.png"
                alt="IAF Member of Multilateral Recognition Arrangement"
                width={96}
                height={61}
                className="h-14 w-auto"
              />
              <div className="text-xs leading-tight">
                <p className="font-semibold text-white">Certified</p>
                <p className="text-brand-400">{site.certification}</p>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-white">
              Quick Links
            </h3>

            <ul className="mt-5 space-y-2.5 text-sm">
              {quickLinks
                .filter(
                  (l) =>
                    (l.href !== "/innovation" || innovationEnabled) &&
                    (l.href !== "/industry" || industryEnabled) &&
                    (l.href !== "/career" || careerEnabled),
                )
                .map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-slate-400 transition-colors hover:text-brand-400"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          {/* Products */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-white">
              {footerCategory?.title ?? "Our Products"}
            </h3>

            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {(footerCategory
                ? byCategory(products, footerCategory.slug)
                : products.slice(0, 10)
              ).map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/products/${p.slug}`}
                    className="text-slate-400 transition-colors hover:text-brand-400"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-white">
              Contact
            </h3>

            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <span className="text-slate-400">
                  {site.name}
                  <br />
                  {contact.address.line1}
                  <br />
                  {contact.address.line2}
                  <br />
                  {contact.address.city}
                </span>
              </li>

              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <span className="flex flex-col">
                  {contact.emails.map((e) => (
                    <a
                      key={e}
                      href={`mailto:${e}`}
                      className="text-slate-400 transition-colors hover:text-brand-400"
                    >
                      {e}
                    </a>
                  ))}
                </span>
              </li>

              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <span className="flex flex-col text-slate-400">
                  <a
                    href={contact.phones[0]?.href}
                    className="transition-colors hover:text-brand-400"
                  >
                    {contact.phones[0]?.label}
                  </a>
                  <a
                    href={(contact.phones[1] ?? contact.phones[0])?.href}
                    className="transition-colors hover:text-brand-400"
                  >
                    {contact.phoneNote}
                  </a>
                </span>
              </li>
            </ul>

            <div className="mt-6 flex items-center gap-4">
              <Image
                src="/images/qrcode.png"
                alt="QR code to save M.V.TECHNICS contact details"
                width={128}
                height={128}
                unoptimized
                className="h-32 w-32 shrink-0 rounded-xl bg-white p-1.5 shadow-lg shadow-black/30"
              />
              <p className="text-sm leading-relaxed text-slate-400">
                Scan the QR code to save our contact details.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {year} {site.name}. All Rights Reserved.
          </p>

          <p>
            Designed and Developed by{" "}
            <a
              href={site.credit.url}
              target="_blank"
              rel="noopener"
              className="font-medium text-slate-300 transition-colors hover:text-brand-400"
            >
              {site.credit.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
