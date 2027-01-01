"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import SilluAvatar from "@/components/sillu/SilluAvatar";
import { NAV, isActive } from "./nav";
import { useCounts } from "./useCounts";

export default function Sidebar() {
  const path = usePathname();
  const counts = useCounts();
  return (
    <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col px-3 py-4 md:flex">
      <Link href="/" className="mb-5 flex items-center gap-2.5 px-2">
        <SilluAvatar size={30} />
        <span className="text-[15px] font-semibold tracking-tight">SillyMedia</span>
      </Link>

      <Link href="/agent?new=1" className="btn-accent mb-5 w-full justify-start">
        <Plus size={16} strokeWidth={2.5} />
        New chat
      </Link>

      <nav className="scrollbar-none flex-1 space-y-5 overflow-y-auto">
        {NAV.map((section, i) => (
          <div key={i}>
            {section.group && <p className="mb-1 px-2.5 text-xs font-medium text-muted">{section.group}</p>}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = isActive(path, item.href);
                const n = item.badge ? counts[item.badge] : 0;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`group flex h-9 items-center gap-2.5 rounded-xl px-2.5 text-sm transition-colors ${
                        active ? "bg-surface font-medium text-ink shadow-[var(--shadow-sm)] ring-1 ring-line" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                      }`}
                    >
                      <item.icon size={17} strokeWidth={active ? 2.2 : 1.8} className={active ? "text-ink" : "text-muted group-hover:text-ink"} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {n > 0 && (
                        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-semibold text-accent-ink">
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

      <Link href="/settings" className="mt-4 block rounded-2xl border border-line bg-surface p-3 text-xs transition-colors hover:border-line-strong">
        <p className="font-medium text-ink">Hybrid marketing</p>
        <p className="mt-0.5 leading-relaxed text-muted">Sillu does the daily work. SillyMedia experts step in when it matters.</p>
      </Link>
    </aside>
  );
}
