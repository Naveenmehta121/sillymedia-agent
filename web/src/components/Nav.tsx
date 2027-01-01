"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home", emoji: "🏠" },
  { href: "/agent", label: "Chat with Sillu", emoji: "💬" },
  { href: "/approvals", label: "Approvals", emoji: "✅" },
  { href: "/create", label: "Create post", emoji: "✍️" },
  { href: "/reviews", label: "Review replies", emoji: "⭐" },
  { href: "/calendar", label: "Calendar", emoji: "📅" },
  { href: "/expert", label: "Human expert", emoji: "🤝" },
  { href: "/brand", label: "Brand profile", emoji: "🏪" },
  { href: "/settings", label: "Plan & settings", emoji: "⚙️" },
];

export default function Nav() {
  const path = usePathname();
  const item = (l: { href: string; label: string; emoji: string }) => {
    const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
    return (
      <Link
        key={l.href}
        href={l.href}
        className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium ${
          active ? "bg-brand text-brand-ink" : "text-black/70 hover:bg-black/5"
        }`}
      >
        <span aria-hidden>{l.emoji}</span>
        {l.label}
      </Link>
    );
  };
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col">
      {links.map(item)}
      <div className="my-2 hidden border-t border-black/10 md:block" />
      <span className="hidden px-3 text-[10px] font-semibold uppercase tracking-wider text-black/40 md:block">
        SillyMedia team
      </span>
      {item({ href: "/desk", label: "Team desk", emoji: "🧑‍💼" })}
    </nav>
  );
}
