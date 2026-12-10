"use client";

import { Menu } from "lucide-react";
import type { NavMenuItem } from "@/lib/nav";
import { toggleNavItemVisible } from "@/app/admin/actions";
import ActionButton from "@/components/admin/ActionButton";
import { Card } from "@/components/admin/ui";

/** Admin → Navbar menus: one on/off switch per main-navbar item. Changes apply immediately. */
export default function NavMenuEditor({ items }: { items: NavMenuItem[] }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Menu className="h-4.5 w-4.5" />
        </span>
        <div>
          <h2 className="font-display font-semibold text-ink-900">Navbar &amp; footer menus</h2>
          <p className="text-xs text-slate-500">{items.filter((i) => i.visible).length} of {items.length} menus visible</p>
        </div>
      </div>
      <ul className="divide-y divide-slate-100">
        {items.map((item) => (
          <li key={item.href} className="flex items-center gap-4 px-5 py-3.5">
            <div className="min-w-0 flex-1">
              <p className={`truncate font-medium ${item.visible ? "text-ink-900" : "text-slate-400"}`}>{item.label}</p>
              <p className="truncate text-xs text-slate-500">{item.visible ? item.href : "Hidden · not shown in the navbar or footer"}</p>
            </div>
            <ActionButton
              action={toggleNavItemVisible.bind(null, item.href, !item.visible)}
              switchOn={item.visible}
              title={item.visible ? "Shown (click to hide)" : "Hidden (click to show)"}
              className="group/sw shrink-0 rounded-full py-1 pr-1 pl-1 sm:pr-2.5"
            >
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                  item.visible ? "bg-brand-600" : "bg-slate-300"
                }`}
                aria-hidden="true"
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
                    item.visible ? "left-[18px]" : "left-0.5"
                  }`}
                />
              </span>
              <span className="hidden text-xs font-semibold text-slate-500 sm:inline">{item.visible ? "On" : "Off"}</span>
            </ActionButton>
          </li>
        ))}
      </ul>
    </Card>
  );
}
