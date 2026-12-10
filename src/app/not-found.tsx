import Link from "next/link";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";
import SiteShell from "@/components/layout/SiteShell";

// Rendered for unknown URLs outside the (site) layout too, so it brings its own chrome.
export default function NotFound() {
  return (
    <SiteShell>
      <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-ink-950 pt-24 text-white">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600/30 blur-[120px]" />
        <div className="container-x relative text-center">
          <p className="eyebrow justify-center text-brand-400">404</p>
          <h1 className="heading-xl mt-4">Page not found</h1>
          <p className="mx-auto mt-5 max-w-md text-slate-300">
            The page you are looking for may have moved. Try our products or head back home.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <ButtonLink href="/">Back to home <ArrowIcon /></ButtonLink>
            <Link href="/products" className="text-sm font-semibold text-white/80 hover:text-white">
              Browse products
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
