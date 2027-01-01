import { Suspense } from "react";
import Link from "next/link";
import { getBrand, getSettings, listExpertRequests, listPosts, listReminders } from "@/lib/store";
import DailyBrief from "@/components/DailyBrief";

export default function Home() {
  return (
    <Suspense fallback={<p className="text-sm text-black/50">Loading…</p>}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const [brand, settings, posts, reminders, expert] = await Promise.all([
    getBrand(),
    getSettings(),
    listPosts(),
    listReminders(),
    listExpertRequests(),
  ]);
  const count = (s: string) => posts.filter((p) => p.status === s).length;
  const openReminders = reminders.filter((r) => !r.done).length;
  const expertOpen = expert.filter((r) => r.status !== "resolved").length;

  const stats = [
    { href: "/approvals", label: "Waiting for you", value: count("pending_approval"), emoji: "✅" },
    { href: "/calendar", label: "Scheduled", value: count("scheduled"), emoji: "📅" },
    { href: "/expert", label: "With experts", value: count("expert_review") + expertOpen, emoji: "🤝" },
    { href: "/calendar", label: "Reminders", value: openReminders, emoji: "⏰" },
  ];

  const tiles = [
    { href: "/agent", emoji: "💬", title: "Chat with Sillu", body: "Plan a month of content, draft posts, set reminders, just by chatting." },
    { href: "/create", emoji: "✍️", title: "Create a post", body: "Captions, hashtags, visual ideas and image prompts in your brand voice." },
    { href: "/reviews", emoji: "⭐", title: "Reply to reviews", body: "Paste a Google review and get a reply that sounds like you." },
    { href: "/expert", emoji: "🤝", title: "Ask a human expert", body: "Shoots, ads, tricky complaints: the SillyMedia team has your back." },
  ];

  return (
    <div className="space-y-6">
      <DailyBrief name={brand?.name} hasBrand={Boolean(brand)} />

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card block hover:border-black/30">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-black">{s.value}</span>
              <span className="text-xl">{s.emoji}</span>
            </div>
            <div className="text-xs font-semibold uppercase tracking-wide text-black/50">{s.label}</div>
          </Link>
        ))}
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href} className="card block hover:-translate-y-0.5 hover:border-black/30">
            <h2 className="font-bold">
              {t.emoji} {t.title}
            </h2>
            <p className="mt-1 text-sm text-black/60">{t.body}</p>
          </Link>
        ))}
      </section>

      <p className="text-center text-xs text-black/40">
        Plan: {settings.plan === "done_with_you" ? "Done-with-you (experts review every post)" : "Self-serve"} ·{" "}
        <Link href="/settings" className="underline">
          change
        </Link>
      </p>
    </div>
  );
}
