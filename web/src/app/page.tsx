import { Suspense } from "react";
import Link from "next/link";
import { getBrand, listPosts, listReminders } from "@/lib/store";


export default function Home() {
  return (
    <Suspense fallback={<p className="text-sm text-black/50">Loading…</p>}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const [brand, posts, reminders] = await Promise.all([getBrand(), listPosts(), listReminders()]);
  const scheduled = posts.filter((p) => p.status === "scheduled").length;
  const drafts = posts.filter((p) => p.status === "draft").length;
  const openReminders = reminders.filter((r) => !r.done).length;

  const tiles = [
    { href: "/agent", title: "Ask Silly Agent", body: "Plan a month of content, draft posts, set reminders, just by chatting." },
    { href: "/create", title: "Create a post", body: "Captions, hashtags, visual ideas and image prompts in your brand voice." },
    { href: "/reviews", title: "Reply to reviews", body: "Paste a Google review and get a reply that sounds like you." },
    { href: "/calendar", title: "Content calendar", body: "Everything drafted, scheduled and due." },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-black tracking-tight">
          {brand ? `Hi ${brand.name} 👋` : "Your AI marketing team"}
        </h1>
        <p className="mt-1 text-black/60">
          {brand
            ? "What are we working on today?"
            : "Start by telling us about your business. Everything else uses it."}
        </p>
        {!brand && (
          <Link href="/brand" className="btn mt-4">
            Set up brand profile
          </Link>
        )}
      </header>

      <section className="grid grid-cols-3 gap-3">
        <Stat label="Scheduled posts" value={scheduled} />
        <Stat label="Drafts" value={drafts} />
        <Stat label="Open reminders" value={openReminders} />
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href} className="card block hover:border-black/30">
            <h2 className="font-bold">{t.title}</h2>
            <p className="mt-1 text-sm text-black/60">{t.body}</p>
          </Link>
        ))}
      </section>

      <section className="card">
        <h2 className="font-bold">Coming next</h2>
        <p className="mt-1 text-sm text-black/60">
          Direct publishing to Instagram and Facebook, live Google reviews, AI images and reels, WhatsApp and email
          reminders. See docs/PLAN.md for the roadmap.
        </p>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card">
      <div className="text-3xl font-black">{value}</div>
      <div className="text-xs font-semibold uppercase tracking-wide text-black/50">{label}</div>
    </div>
  );
}
