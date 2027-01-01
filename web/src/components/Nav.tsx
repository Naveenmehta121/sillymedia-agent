"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/agent", label: "Silly Agent" },
  { href: "/create", label: "Create post" },
  { href: "/reviews", label: "Review replies" },
  { href: "/calendar", label: "Calendar" },
  { href: "/brand", label: "Brand profile" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col">
      {links.map((l) => {
        const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
              active ? "bg-brand text-brand-ink" : "text-black/70 hover:bg-black/5"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
