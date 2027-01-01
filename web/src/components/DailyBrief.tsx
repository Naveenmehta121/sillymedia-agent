"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/components/api";
import Sillu, { type Mood } from "@/components/Sillu";

type Brief = {
  date: string;
  headline: string;
  today: string[];
  needs_you: string[];
  post_ideas: { title: string; why_now: string; platform: string }[];
  tip: string;
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function DailyBrief({ name, hasBrand }: { name?: string; hasBrand: boolean }) {
  const [brief, setBrief] = useState<Brief | null>(null);
  const [loading, setLoading] = useState(true);
  const [making, setMaking] = useState(false);
  const [error, setError] = useState("");
  const [mood, setMood] = useState<Mood>("idle");
  const [hello, setHello] = useState("Hello");

  useEffect(() => {
    api<{ brief: Brief | null }>("/api/brief")
      .then((d) => setBrief(d.brief))
      // Greeting depends on the visitor's clock, so set it after hydration.
      .then(() => setHello(greeting()))
      .finally(() => setLoading(false));
  }, []);

  async function make() {
    setMaking(true);
    setError("");
    setMood("thinking");
    try {
      const d = await api<{ brief: Brief }>("/api/brief", {});
      setBrief(d.brief);
      setMood("celebrate");
      setTimeout(() => setMood("idle"), 2500);
    } catch (err) {
      setError((err as Error).message);
      setMood("oops");
    } finally {
      setMaking(false);
    }
  }

  const speech = !hasBrand
    ? "Hi! I'm Sillu. Tell me about your business and I'll start working for you."
    : brief
      ? brief.headline
      : making
        ? "Going through your calendar and this week's festivals…"
        : "Want me to put together today's plan?";

  return (
    <section className="rounded-3xl border-2 border-brand-ink/10 bg-gradient-to-br from-[#fff3b0] via-[#fff8d6] to-white p-5">
      <div className="flex items-start gap-4">
        <Sillu mood={!hasBrand ? "happy" : making ? "thinking" : mood} size={96} className="shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-black/50">
            {hello}
            {name ? `, ${name}` : ""} 👋
          </p>
          <div className="relative mt-1 inline-block rounded-2xl rounded-tl-sm border-2 border-brand-ink/10 bg-white px-4 py-2.5 text-base font-semibold">
            {loading ? "…" : speech}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {!hasBrand ? (
              <Link href="/brand" className="btn">
                Set up my business
              </Link>
            ) : (
              <>
                <button className="btn" onClick={make} disabled={making}>
                  {making ? "Working on it…" : brief ? "Refresh today's brief" : "☀️ Make today's brief"}
                </button>
                <Link href="/agent" className="btn-ghost">
                  Chat with Sillu
                </Link>
              </>
            )}
          </div>
          {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
        </div>
      </div>

      {brief && (
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <BriefList title="📅 Today" items={brief.today} empty="Nothing going out today." />
          <BriefList title="🙋 Needs you" items={brief.needs_you} empty="All clear. Chai break! ☕" />
          <div className="rounded-2xl bg-white p-4">
            <h3 className="text-sm font-bold">💡 Post ideas</h3>
            <ul className="mt-2 space-y-2 text-sm">
              {brief.post_ideas.map((i) => (
                <li key={i.title}>
                  <Link href={`/agent`} className="font-semibold hover:underline">
                    {i.title}
                  </Link>
                  <span className="block text-xs text-black/60">
                    {i.platform} · {i.why_now}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="rounded-2xl bg-brand-ink p-3 text-sm text-white md:col-span-3">
            <b>Sillu&apos;s tip:</b> {brief.tip}
          </p>
        </div>
      )}
    </section>
  );
}

function BriefList({ title, items, empty }: { title: string; items: string[]; empty: string }) {
  return (
    <div className="rounded-2xl bg-white p-4">
      <h3 className="text-sm font-bold">{title}</h3>
      {items.length ? (
        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">
          {items.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-black/50">{empty}</p>
      )}
    </div>
  );
}
