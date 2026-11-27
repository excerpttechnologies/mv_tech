"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  Bell,
  Briefcase,
  Building2,
  ChevronRight,
  Cog,
  ExternalLink,
  Eye,
  Factory,
  FileText,
  Globe,
  HandHeart,
  House,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { logout } from "@/app/admin/actions";

type Counts = { newApplications: number; unreadEnquiries: number };
type NavItem = { href: string; label: string; icon: LucideIcon; count?: keyof Counts };

const groups: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }] },
  {
    title: "Content",
    items: [
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/careers", label: "Careers", icon: Briefcase },
    ],
  },
  {
    title: "Inbox",
    items: [
      { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, count: "unreadEnquiries" },
      { href: "/admin/applications", label: "Applications", icon: FileText, count: "newApplications" },
    ],
  },
  {
    title: "Website",
    items: [
      { href: "/admin/home", label: "Home page", icon: House },
      { href: "/admin/about", label: "About Us page", icon: Building2 },
      { href: "/admin/industry", label: "Industry & Clients", icon: Globe },
      { href: "/admin/capabilities", label: "Capabilities", icon: Factory },
      { href: "/admin/machinery", label: "Machinery", icon: Cog },
      { href: "/admin/section-visibility", label: "Section Visibility", icon: Eye },
      { href: "/admin/career-page", label: "Career page", icon: UsersRound },
      { href: "/admin/social-responsibility", label: "Social responsibility", icon: HandHeart },
    ],
  },
  { title: "Settings", items: [{ href: "/admin/settings", label: "Contact details", icon: Settings }] },
];

const allItems = groups.flatMap((g) => g.items);

/** Breadcrumb trail for the top bar, e.g. Products › Edit. */
function crumbsFor(pathname: string) {
  const section = [...allItems].reverse().find((i) => (i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href)));
  const trail = [{ label: section?.label ?? "Dashboard", href: section?.href ?? "/admin" }];
  if (section && section.href !== "/admin" && pathname !== section.href) {
    trail.push({ label: pathname.endsWith("/new") ? "Add new" : "Edit", href: pathname });
  }
  return trail;
}

const initials = (email: string) => {
  const name = email.split("@")[0].replace(/[^a-zA-Z]+/g, " ").trim();
  const parts = name.split(" ").filter(Boolean);
  return ((parts[0]?.[0] ?? "A") + (parts[1]?.[0] ?? "")).toUpperCase();
};

export default function AdminShell({
  email,
  counts,
  children,
}: {
  email: string;
  counts: Counts;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile drawer on navigation.
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  // While the drawer is open: lock page scroll and close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const unread = counts.unreadEnquiries + counts.newApplications;
  // The bell opens whichever inbox has something new.
  const bellHref =
    counts.unreadEnquiries === 0 && counts.newApplications > 0 ? "/admin/applications" : "/admin/enquiries?filter=unread";
  const crumbs = crumbsFor(pathname);

  const sidebar = (layoutGroup: string) => (
    <div className="relative flex h-full flex-col overflow-hidden">
      {/* Soft brand glow + grid texture */}
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
      <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-brand-600/25 blur-[90px]" />

      <Link href="/admin" className="relative flex items-center gap-3 px-6 pt-5 pb-4">
        <Image src="/images/logo.png" alt="" width={34} height={39} className="h-9 w-auto" />
        <span className="leading-tight">
          <span className="block font-display text-lg font-bold tracking-tight text-white">
            M.V.<span className="text-brand-500">TECHNICS</span>
          </span>
          <span className="block text-[11px] font-medium uppercase tracking-[0.22em] text-slate-500">Admin</span>
        </span>
      </Link>

      <nav className="scrollbar-sidebar relative flex-1 space-y-4 overflow-y-auto px-3" aria-label="Admin">
        {groups.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map(({ href, label, icon: Icon, count }) => {
                const active = isActive(href);
                const n = count ? counts[count] : 0;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                        active ? "text-white" : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      {active && (
                        // The highlight glides between items when you navigate.
                        <motion.span
                          layoutId={`nav-active-${layoutGroup}`}
                          transition={{ type: "spring", stiffness: 420, damping: 36 }}
                          className="absolute inset-0 rounded-xl bg-white/[0.07] ring-1 ring-inset ring-white/10"
                        >
                          <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-500 shadow-[0_0_12px_rgb(15_179_95/0.8)]" />
                        </motion.span>
                      )}
                      <Icon
                        className={`relative h-[18px] w-[18px] shrink-0 transition-colors ${
                          active ? "text-brand-400" : "text-slate-500 group-hover:text-slate-300"
                        }`}
                      />
                      <span className="relative flex-1">{label}</span>
                      {n > 0 && (
                        <span className="relative min-w-6 rounded-full bg-brand-500 px-1.5 py-0.5 text-center text-[11px] font-bold text-white">
                          {n}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="mb-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-white/[0.04] hover:text-white"
        >
          <ExternalLink className="h-[18px] w-[18px] text-slate-500" />
          View website
        </a>
        <div className="flex items-center gap-3 rounded-2xl bg-white/[0.05] p-3 ring-1 ring-inset ring-white/10">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-400 to-brand-700 text-xs font-bold text-white">
            {initials(email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">Administrator</p>
            <p className="truncate text-xs text-slate-400" title={email}>
              {email}
            </p>
          </div>
          <form action={logout}>
            <button
              type="submit"
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-500/15 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f6f8]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r border-white/[0.06] bg-ink-950 lg:block">{sidebar("desktop")}</aside>

      {/*
        Mobile drawer: slides in from the left over a fading backdrop. It is
        always rendered (parked off-screen, inert, click-through when closed) so
        opening only animates a transform and opacity: nothing has to be laid
        out or painted for the first time mid-animation, which made the first
        slide-in stutter. No backdrop blur for the same reason.
      */}
      <motion.div
        className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}
        role="dialog"
        aria-modal="true"
        aria-label="Admin menu"
        aria-hidden={!open}
        inert={!open}
        initial={false}
        animate={open ? "open" : "closed"}
      >
        <motion.button
          type="button"
          aria-label="Close menu"
          tabIndex={-1}
          onClick={() => setOpen(false)}
          variants={{ open: { opacity: 1 }, closed: { opacity: 0 } }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          style={{ opacity: 0 }}
          className="absolute inset-0 bg-ink-950/70"
        />
        <motion.aside
          variants={{ open: { x: 0 }, closed: { x: "-100%" } }}
          transition={{ type: "tween", duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          style={{ x: "-100%" }}
          className="relative h-full w-72 max-w-[85vw] bg-ink-950 will-change-transform"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="absolute right-3 top-6 z-10 rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
          {sidebar("mobile")}
        </motion.aside>
      </motion.div>

      <div className="lg:pl-[264px]">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 sm:px-5 lg:px-6">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="-ml-1 rounded-xl p-2 text-ink-900 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/admin" className="flex items-center gap-2 lg:hidden">
              <Image src="/images/logo.png" alt="" width={26} height={30} className="h-7 w-auto" />
            </Link>

            <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex">
              <Link href="/admin" className="text-slate-400 transition hover:text-slate-600">
                Admin
              </Link>
              {crumbs.map((c, i) => (
                <span key={c.href + i} className="flex min-w-0 items-center gap-1.5">
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                  {i === crumbs.length - 1 ? (
                    <span className="truncate font-semibold text-ink-900" aria-current="page">
                      {c.label}
                    </span>
                  ) : (
                    <Link href={c.href} className="truncate text-slate-500 transition hover:text-slate-700">
                      {c.label}
                    </Link>
                  )}
                </span>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-2">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-ink-900 sm:inline-flex"
              >
                <ExternalLink className="h-3.5 w-3.5" /> View site
              </a>
              <Link
                href={bellHref}
                title={unread > 0 ? `${unread} new item${unread === 1 ? "" : "s"}` : "No new messages"}
                aria-label={unread > 0 ? `${unread} new messages` : "No new messages"}
                className="relative rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-slate-300 hover:text-ink-900"
              >
                <Bell className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </Link>
              <span
                title={email}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-brand-400 to-brand-700 text-xs font-bold text-white ring-2 ring-white"
              >
                {initials(email)}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] px-4 py-5 sm:px-5 lg:px-6 lg:py-6">{children}</main>
      </div>
    </div>
  );
}
