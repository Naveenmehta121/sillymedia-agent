"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Lightbulb, RefreshCw, Send, Sun } from "lucide-react";
import { motion } from "motion/react";
import { api } from "@/components/api";

type Brief = {
  date: string;
  headline: string;
  today: string[];
  needs_you: string[];
  post_ideas: { title: string; why_now: string; platform: string }[];
  tip: string;
};

const fade = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.05 * i, duration: 0.45, ease: [0.2, 0.8, 0.2, 1] as const },
});

export default function TodayBrief() {
  const [brief, setBrief] = useState<Brief | null>(null);
  const [loading, setLoading] = useState(true);
  const [making, setMaking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ brief: Brief | null }>("/api/brief")
      .then((d) => setBrief(d.brief))
      .finally(() => setLoading(false));
  }, []);

  async function make() {
    setMaking(true);
    setError("");
    try {
      setBrief((await api<{ brief: Brief }>("/api/brief", {})).brief);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setMaking(false);
    }
  }

  const date = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{date}</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">{brief ? brief.headline : "Your morning brief"}</h2>
        </div>
        <button className="btn-ghost" onClick={make} disabled={making}>
          {brief ? <RefreshCw size={15} className={making ? "animate-spin" : ""} /> : <Sun size={15} />}
          {making ? "Sillu is thinking…" : brief ? "Refresh" : "Make today's brief"}
        </button>
      </div>
      {error && <p className="mb-4 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-[20px] bg-surface-2" />
          ))}
        </div>
      ) : !brief ? (
        <div className="card flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-medium">No brief yet today</p>
            <p className="text-sm text-muted">Sillu checks your calendar, approvals and upcoming festivals, then tells you what matters.</p>
          </div>
          <button className="btn" onClick={make} disabled={making}>
            <Sun size={15} />
            {making ? "Working on it…" : "Make today's brief"}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-6">
          <motion.div {...fade(0)} className="card md:col-span-3">
            <h3 className="flex items-center gap-2 text-sm font-medium text-muted">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-accent-ink">
                <Check size={13} strokeWidth={3} />
              </span>
              Needs you
            </h3>
            <List items={brief.needs_you} empty="All clear. Enjoy your chai." />
            {brief.needs_you.length > 0 && (
              <Link href="/approvals" className="mt-4 inline-flex items-center gap-1 text-sm font-medium hover:gap-2">
                Open approvals <ArrowRight size={14} />
              </Link>
            )}
          </motion.div>
          <motion.div {...fade(1)} className="card md:col-span-3">
            <h3 className="flex items-center gap-2 text-sm font-medium text-muted">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-surface-2">
                <Send size={12} />
              </span>
              Going out today
            </h3>
            <List items={brief.today} empty="Nothing scheduled for today." />
          </motion.div>
          <motion.div {...fade(2)} className="card md:col-span-4">
            <h3 className="flex items-center gap-2 text-sm font-medium text-muted">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-surface-2">
                <Lightbulb size={13} />
              </span>
              Ideas for this week
            </h3>
            <ul className="mt-3 divide-y divide-line">
              {brief.post_ideas.map((idea) => (
                <li key={idea.title}>
                  <Link
                    href={`/agent?q=${encodeURIComponent(`Create a post: ${idea.title} (${idea.platform}). Why now: ${idea.why_now}`)}`}
                    className="group flex items-center gap-3 py-3"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{idea.title}</p>
                      <p className="text-sm text-muted">
                        {idea.platform} · {idea.why_now}
                      </p>
                    </div>
                    <span className="grid h-8 w-8 place-items-center rounded-full border border-line transition group-hover:bg-ink group-hover:text-bg">
                      <ArrowRight size={14} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div {...fade(3)} className="relative overflow-hidden rounded-[20px] bg-ink p-5 text-bg md:col-span-2">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/40 blur-3xl" />
            <p className="relative text-sm font-medium opacity-70">Sillu&apos;s tip</p>
            <p className="relative mt-2 text-[17px] font-medium leading-snug">{brief.tip}</p>
          </motion.div>
        </div>
      )}
    </section>
  );
}

function List({ items, empty }: { items: string[]; empty: string }) {
  if (!items.length) return <p className="mt-3 text-[15px] text-muted">{empty}</p>;
  return (
    <ul className="mt-3 space-y-2.5">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2.5 text-[15px] leading-snug">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/40" />
          {t}
        </li>
      ))}
    </ul>
  );
}
