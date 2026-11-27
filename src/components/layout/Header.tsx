"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  Mail,
  Menu,
  Phone,
  LogIn,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { mainNav, site } from "@/data/site";
import { byCategory } from "@/data/products";
import { useQuote } from "@/components/forms/QuoteModal";
import { useSiteData, type NavProduct } from "@/components/layout/SiteData";
import type { Category } from "@/data/products";

const MENU_MAX_CATEGORIES = 5;
const MENU_MAX_PRODUCTS = 12;

function menuColumns(products: NavProduct[], categories: Category[]) {
  const withProducts = categories.filter(
    (c) => byCategory(products, c.slug).length > 0,
  );

  return {
    columns: withProducts.slice(0, MENU_MAX_CATEGORIES).map((cat) => {
      const all = byCategory(products, cat.slug);
      return {
        cat,
        items: all.slice(0, MENU_MAX_PRODUCTS),
        more: Math.max(all.length - MENU_MAX_PRODUCTS, 0),
      };
    }),
    moreCategories: Math.max(
      withProducts.length - MENU_MAX_CATEGORIES,
      0,
    ),
  };
}

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const { openQuote } = useQuote();

  const {
    contact,
    products,
    categories,
    isAdmin,
    innovationEnabled,
    industryEnabled,
    careerEnabled,
  } = useSiteData();

  const { columns: menuCategories, moreCategories } = menuColumns(
    products,
    categories,
  );

  const phone = contact.phones[0];
  const email = contact.emails[0];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [prevPath, setPrevPath] = useState(pathname);

  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
    setMega(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const headerNav = mainNav.filter(
    (item) =>
      (item.href !== "/industry" || industryEnabled) &&
      (item.href !== "/innovation" || innovationEnabled) &&
      (item.href !== "/career" || careerEnabled),
  );

  const solid = scrolled || open;
  const isHome = pathname === "/";

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Top utility bar */}
      <div
        className={`hidden transition-all duration-300 md:block ${
          scrolled
            ? "max-h-0 overflow-hidden opacity-0"
            : "max-h-12 opacity-100"
        }`}
      >
        <div
          className={`border-b text-xs text-slate-300 backdrop-blur ${
            isHome
              ? "border-brand-400/10 bg-[#061529]/92"
              : "border-white/10 bg-ink-950/70"
          }`}
        >
          <div className="container-x flex h-10 items-center justify-between">
            <div className="flex items-center gap-6">
              <a
                href={phone?.href}
                className="flex items-center gap-1.5 transition-colors hover:text-white"
              >
                <Phone className="h-3.5 w-3.5 text-brand-400" />
                {phone?.label}
              </a>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-1.5 transition-colors hover:text-white"
              >
                <Mail className="h-3.5 w-3.5 text-brand-400" />
                {email}
              </a>
            </div>
            <div className="flex items-center gap-2 font-medium">
              <ShieldCheck className="h-4 w-4 text-brand-400" />
              <span>Certified {site.certification}</span>
              <span className="mx-2 h-3 w-px bg-white/20" />
              <span className="text-accent-400">
                Celebrating our {site.anniversary}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div
        className={`transition-all duration-300 ${
          solid
            ? "border-b border-slate-200/70 bg-white/90 shadow-[0_8px_30px_-12px_rgb(6_11_20/0.25)] backdrop-blur-xl"
            : isHome
              ? "bg-[#07182c]/18"
              : "bg-transparent"
        }`}
      >
        <div className="container-x flex h-[76px] items-center justify-between gap-6">
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label={`${site.name} home`}
          >
            <Image
              src="/images/logo.png"
              alt=""
              width={44}
              height={50}
              priority
              className="h-11 w-auto"
            />
            <span
              className={`font-display text-xl font-bold tracking-tight transition-colors ${
                solid ? "text-ink-900" : "text-white"
              }`}
            >
              M.V.<span className="text-brand-600">TECHNICS</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            className="hidden items-center gap-0.5 whitespace-nowrap lg:flex"
            aria-label="Main"
          >
            {headerNav.map((item) => {
              const active = isActive(item.href);
              const color = solid
                ? active
                  ? "text-brand-700"
                  : "text-ink-800 hover:text-brand-700"
                : active
                  ? "text-white"
                  : "text-white/85 hover:text-white";

              if (item.href === "/products") {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setMega(true)}
                    onMouseLeave={() => setMega(false)}
                  >
                    <Link
                      href={item.href}
                      className={`flex items-center gap-1 rounded-full px-3 py-2 text-[13px] font-medium transition-colors xl:px-3.5 xl:text-sm ${color}`}
                      aria-expanded={mega}
                    >
                      {item.label}
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          mega ? "rotate-180" : ""
                        }`}
                      />
                    </Link>

                    {mega && (
                      <div
                        className="absolute inset-x-0 top-full h-7"
                        aria-hidden="true"
                      />
                    )}

                    <AnimatePresence>
                      {mega && (
                        <motion.div
                          initial={{ opacity: 0, y: 12, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.98 }}
                          transition={{ duration: 0.22, ease: "easeOut" }}
                          style={{ top: scrolled ? 76 : 116 }}
                          className="pointer-events-none fixed inset-x-0 flex justify-center px-4 pt-2"
                        >
                          <div className="pointer-events-auto max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_30px_80px_-20px_rgb(6_11_20/0.35)]">
                            <div
                              className="grid gap-6"
                              style={{
                                gridTemplateColumns: `repeat(${Math.max(
                                  menuCategories.length,
                                  1,
                                )}, minmax(150px, 230px))`,
                              }}
                            >
                              {menuCategories.map(({ cat, items, more }) => (
                                <div key={cat.slug}>
                                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
                                    {cat.title}
                                  </p>
                                  <ul className="space-y-1">
                                    {items.map((p) => (
                                      <li key={p.slug}>
                                        <Link
                                          href={`/products/${p.slug}`}
                                          className={`block rounded-lg px-2.5 py-1.5 text-sm transition-colors hover:bg-brand-50 hover:text-brand-700 ${
                                            pathname === `/products/${p.slug}`
                                              ? "bg-brand-50 text-brand-700"
                                              : "text-slate-700"
                                          }`}
                                        >
                                          {p.name}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                  {more > 0 && (
                                    <Link
                                      href={`/products#${cat.slug}`}
                                      className="mt-1 block px-2.5 text-xs font-semibold text-brand-700 hover:underline"
                                    >
                                      +{more} more
                                    </Link>
                                  )}
                                </div>
                              ))}
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                              <p className="text-sm text-slate-500">
                                {moreCategories > 0
                                  ? `+ ${moreCategories} more categor${
                                      moreCategories === 1 ? "y" : "ies"
                                    } on the products page.`
                                  : "With our vast experience we offer our products to our clients."}
                              </p>
                              <Link
                                href="/products"
                                className="text-sm font-semibold text-brand-700 hover:underline"
                              >
                                View all products →
                              </Link>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-full px-3 py-2 text-[13px] font-medium transition-colors xl:px-3.5 xl:text-sm ${color}`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className={`absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full ${
                        solid ? "bg-brand-600" : "bg-accent-500"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => openQuote()}
              className="hidden whitespace-nowrap rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgb(0_152_70/0.7)] transition-all hover:-translate-y-0.5 hover:bg-brand-700 sm:inline-flex"
            >
              Get a Quote
            </button>

            <Link
              href={isAdmin ? "/admin" : "/admin/login"}
              title={isAdmin ? "Admin panel" : "Admin login"}
              aria-label={isAdmin ? "Admin panel" : "Admin login"}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                solid
                  ? "border-slate-200 text-ink-900 hover:border-brand-600 hover:text-brand-700"
                  : "border-white/25 text-white hover:bg-white/10"
              }`}
            >
              {isAdmin ? (
                <UserRound className="h-4 w-4" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors lg:hidden ${
                solid
                  ? "border-slate-200 text-ink-900"
                  : "border-white/25 text-white"
              }`}
            >
              {open ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-[76px] bottom-0 z-40 overflow-y-auto bg-white lg:hidden"
          >
            <motion.nav
              initial="hidden"
              animate="show"
              exit="hidden"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.04 } },
              }}
              className="container-x flex flex-col py-6"
              aria-label="Mobile"
            >
              {headerNav.map((item) =>
                item.href === "/products" ? (
                  <MobileProducts key={item.href} pathname={pathname} />
                ) : (
                  <motion.div
                    key={item.href}
                    variants={{
                      hidden: { opacity: 0, x: -12 },
                      show: { opacity: 1, x: 0 },
                    }}
                  >
                    <Link
                      href={item.href}
                      className={`block border-b border-slate-100 py-4 font-display text-lg font-semibold ${
                        isActive(item.href)
                          ? "text-brand-700"
                          : "text-ink-900"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ),
              )}

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  show: { opacity: 1, y: 0 },
                }}
                className="mt-6 space-y-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    openQuote();
                  }}
                  className="w-full rounded-full bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white"
                >
                  Get a Quote
                </button>

                <div className="flex flex-col gap-2 text-sm text-slate-600">
                  <a href={phone?.href} className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-brand-600" />
                    {phone?.label}
                  </a>
                  <a href={`mailto:${email}`} className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-brand-600" />
                    {email}
                  </a>
                </div>
              </motion.div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function MobileProducts({ pathname }: { pathname: string }) {
  const { products, categories } = useSiteData();
  const { columns: menuCategories } = menuColumns(products, categories);
  const [expanded, setExpanded] = useState(
    pathname.startsWith("/products"),
  );

  return (
    <motion.div
      variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0 } }}
      className="border-b border-slate-100"
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between py-4 font-display text-lg font-semibold text-ink-900"
      >
        Our Products
        <ChevronDown
          className={`h-5 w-5 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="pb-4">
              <Link
                href="/products"
                className="mb-3 block text-sm font-semibold text-brand-700"
              >
                View all products →
              </Link>

              {menuCategories.map(({ cat, items, more }) => (
                <div key={cat.slug} className="mb-4">
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    {cat.title}
                  </p>
                  <ul className="grid grid-cols-2 gap-x-4">
                    {items.map((p) => (
                      <li key={p.slug}>
                        <Link
                          href={`/products/${p.slug}`}
                          className={`block py-1.5 text-sm ${
                            pathname === `/products/${p.slug}`
                              ? "text-brand-700"
                              : "text-slate-700"
                          }`}
                        >
                          {p.name}
                        </Link>
                      </li>
                    ))}
                  </ul>

                  {more > 0 && (
                    <Link
                      href={`/products#${cat.slug}`}
                      className="block py-1.5 text-sm font-semibold text-brand-700"
                    >
                      +{more} more
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
