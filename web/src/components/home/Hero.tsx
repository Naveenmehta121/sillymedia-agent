"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowUp, CalendarRange, Sparkles, Star, Users, Store } from "lucide-react";
import Sillu3D from "@/components/sillu/Sillu3D";
import type { Mood } from "@/components/sillu/mood";

const CHIPS = [
  { icon: CalendarRange, label: "Plan next week", prompt: "Plan next week's posts for Instagram and save them as drafts" },
  { icon: Sparkles, label: "Festive offer post", prompt: "Write a post for the next upcoming festival with an offer, and schedule it" },
  { icon: Star, label: "Reply to a review", prompt: "Help me reply to a Google review. Here it is: " },
  { icon: Users, label: "Ask an expert", prompt: "I need help from a SillyMedia expert with " },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Hero({ name, hasBrand }: { name?: string; hasBrand: boolean }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [mood, setMood] = useState<Mood>("idle");
  const [hello, setHello] = useState("Hello");
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => setHello(greeting()));
    return () => cancelAnimationFrame(id);
  }, []);

  function go(prompt: string) {
    if (!prompt.trim()) return;
    setMood("celebrate");
    setTimeout(() => router.push(`/agent?q=${encodeURIComponent(prompt.trim())}`), 350);
  }

  function pickChip(prompt: string) {
    if (prompt.endsWith(" ")) {
      setText(prompt);
      box.current?.focus();
      setMood("happy");
    } else go(prompt);
  }

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="glow" />
      <div className="dotgrid" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-2 px-5 pb-10 pt-2 md:grid-cols-[1.15fr_0.85fr] md:px-10 md:pb-14 md:pt-10">
        <div className="order-2 md:order-1">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-xs font-medium text-ink-2 backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            Sillu is online
          </p>

          {hasBrand ? (
            <>
              <h1 className="display">
                {hello}, {name}.
                <span className="block text-muted">What should we market today?</span>
              </h1>

              <form
                className="ring-glow mt-8"
                onSubmit={(e) => {
                  e.preventDefault();
                  go(text);
                }}
              >
                <div className="p-2">
                  <textarea
                    ref={box}
                    rows={3}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onFocus={() => setMood("happy")}
                    onBlur={() => setMood("idle")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        go(text);
                      }
                    }}
                    placeholder="Ask Sillu to plan, write, schedule or remind…"
                    className="w-full resize-none bg-transparent px-3 pt-2 text-[16px] leading-relaxed outline-none placeholder:text-muted"
                  />
                  <div className="flex items-center justify-between px-1">
                    <span className="px-2 text-xs text-muted">Enter to send · Shift+Enter for a new line</span>
                    <button
                      aria-label="Send"
                      disabled={!text.trim()}
                      className="grid h-10 w-10 place-items-center rounded-full bg-ink text-bg transition hover:scale-105 disabled:opacity-30"
                    >
                      <ArrowUp size={18} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </form>

              <div className="mt-4 flex flex-wrap gap-2">
                {CHIPS.map((c) => (
                  <button key={c.label} className="chip" onClick={() => pickChip(c.prompt)} onMouseEnter={() => setMood("happy")} onMouseLeave={() => setMood("idle")}>
                    <c.icon size={14} />
                    {c.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h1 className="display">
                Meet Sillu.
                <span className="block text-muted">Your marketing team that never sleeps.</span>
              </h1>
              <p className="mt-5 max-w-lg text-[16px] text-ink-2">
                Sillu writes your posts, replies to reviews and plans your month, in your brand&apos;s voice. SillyMedia&apos;s experts step in for the big stuff.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/brand" className="btn-accent h-12 px-6 text-[15px]" onMouseEnter={() => setMood("happy")} onMouseLeave={() => setMood("idle")}>
                  <Store size={17} />
                  Set up my business
                </Link>
                <Link href="/agent" className="btn-ghost h-12 px-6 text-[15px]">
                  Just say hi
                </Link>
              </div>
            </>
          )}
        </div>

        <div className="order-1 mx-auto h-[190px] w-full max-w-[320px] md:order-2 md:h-[440px] md:max-w-none">
          <Sillu3D mood={mood} greet className="h-full w-full" />
        </div>
      </div>
    </section>
  );
}
