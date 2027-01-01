"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import SilluAvatar from "@/components/sillu/SilluAvatar";
import { MOBILE_TABS, NAV, isActive } from "./nav";
import { useCounts } from "./useCounts";

export function MobileTopBar() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface/80 px-4 backdrop-blur-xl md:hidden">
        <Link href="/" className="flex items-center gap-2">
          <SilluAvatar size={26} />
          <span className="font-semibold tracking-tight">SillyMedia</span>
        </Link>
        <button aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface-2" onClick={() => setOpen(true)}>
          <Menu size={20} />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <nav
            className="absolute inset-x-3 top-3 rounded-3xl border border-line bg-surface p-3 shadow-[var(--shadow-lg)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between px-2">
              <span className="text-sm font-medium text-muted">Menu</span>
              <button aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface-2" onClick={() => setOpen(false)}>
                <X size={20} />
              </button>
            </div>
            {NAV.flatMap((s) => s.items).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] ${isActive(path, item.href) ? "bg-surface-2 font-medium" : ""}`}
              >
                <item.icon size={18} className="text-muted" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}

export function MobileTabBar() {
  const path = usePathname();
  const counts = useCounts();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <ul className="grid grid-cols-5">
        {MOBILE_TABS.map((t) => {
          const active = isActive(path, t.href);
          const n = t.badge ? counts[t.badge] : 0;
          return (
            <li key={t.href}>
              <Link href={t.href} className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] ${active ? "text-ink" : "text-muted"}`}>
                <t.icon size={21} strokeWidth={active ? 2.3 : 1.8} />
                {t.label}
                {n > 0 && (
                  <span className="absolute left-1/2 top-2 ml-2 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-accent-ink">
                    {n}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
