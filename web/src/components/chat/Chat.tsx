"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import ReactMarkdown from "react-markdown";
import { ArrowUp, CalendarRange, Check, Copy, Handshake, RotateCcw, Sparkles, Star, TimerReset } from "lucide-react";
import { api } from "@/components/api";
import Sillu3D from "@/components/sillu/Sillu3D";
import SilluAvatar from "@/components/sillu/SilluAvatar";
import type { Mood } from "@/components/sillu/mood";

// Full API history (includes tool calls); sent back each turn, never edited.
type ApiMessage = { role: "user" | "assistant" | "system"; content: unknown };
type Bubble = { id: string; role: "user" | "assistant"; text: string; reactions: string[]; error?: boolean };

const STORAGE_KEY = "sillu-chat-v2";
const OWNER_REACTIONS = ["❤️", "😂", "🔥", "👍", "🙏"];

const STARTERS = [
  { icon: CalendarRange, title: "Plan my month", text: "Plan 8 Instagram posts for next month and save them as drafts" },
  { icon: Sparkles, title: "Festive offer", text: "Write a festive offer post and schedule it for Friday 7pm" },
  { icon: TimerReset, title: "Weekly nudge", text: "Remind me every Monday at 10am to shoot one reel" },
  { icon: Star, title: "Bad review", text: "Someone left a 2-star review saying delivery was late. Draft a reply." },
  { icon: Handshake, title: "Need a human", text: "I need a professional product shoot. Can a SillyMedia expert help?" },
];

const THINKING = ["Thinking", "Checking your calendar", "Finding the right hook", "Writing in your voice", "Almost there"];

// How Sillu reacts to the owner's message, based on what it just did.
function reactionFor(actions: string[]): { emoji: string; mood: Mood } {
  if (actions.includes("save_post") || actions.includes("reschedule_post")) return { emoji: "🎉", mood: "celebrate" };
  if (actions.includes("ask_expert")) return { emoji: "🤝", mood: "happy" };
  if (actions.includes("set_reminder")) return { emoji: "⏰", mood: "happy" };
  if (actions.includes("reply_to_review")) return { emoji: "💬", mood: "happy" };
  if (actions.includes("draft_posts")) return { emoji: "✍️", mood: "happy" };
  return { emoji: "💛", mood: "happy" };
}

const uid = () => Math.random().toString(36).slice(2, 10);

export default function Chat() {
  const router = useRouter();
  const params = useSearchParams();
  const [history, setHistory] = useState<ApiMessage[]>([]);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mood, setMood] = useState<Mood>("idle");
  const [step, setStep] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const moodTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const historyRef = useRef(history);
  historyRef.current = history;

  // Restore the chat after a refresh (or start fresh with ?new=1).
  useEffect(() => {
    const fresh = params.get("new") === "1";
    const id = requestAnimationFrame(() => {
      if (!fresh) {
        try {
          const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
          if (saved) {
            setHistory(saved.history ?? []);
            setBubbles(saved.bubbles ?? []);
          }
        } catch {}
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
      setLoaded(true);
    });
    return () => cancelAnimationFrame(id);
  }, [params]);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify({ history, bubbles }));
  }, [history, bubbles, loaded]);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [bubbles, busy]);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep((n) => (n + 1) % THINKING.length), 2200);
    return () => clearInterval(t);
  }, [busy]);

  // Auto-grow the composer.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input]);

  const flashMood = useCallback((m: Mood, ms = 2800) => {
    clearTimeout(moodTimer.current);
    setMood(m);
    moodTimer.current = setTimeout(() => setMood("idle"), ms);
  }, []);

  const react = useCallback((id: string, emoji: string, toggle: boolean) => {
    setBubbles((bs) =>
      bs.map((b) => {
        if (b.id !== id) return b;
        const has = b.reactions.includes(emoji);
        if (has && toggle) return { ...b, reactions: b.reactions.filter((r) => r !== emoji) };
        return has ? b : { ...b, reactions: [...b.reactions, emoji] };
      }),
    );
  }, []);

  const send = useCallback(
    async (text: string) => {
      if (!text.trim() || busy) return;
      const next = [...historyRef.current, { role: "user" as const, content: text.trim() }];
      const myId = uid();
      setBubbles((b) => [...b, { id: myId, role: "user", text: text.trim(), reactions: [] }]);
      setInput("");
      setBusy(true);
      setStep(0);
      clearTimeout(moodTimer.current);
      setMood("thinking");
      setTimeout(() => react(myId, "👀", false), 400); // Sillu "sees" it

      try {
        const data = await api<{ reply: string; actions: string[]; messages: ApiMessage[] }>("/api/agent", {
          messages: next,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
        setHistory(data.messages);
        const { emoji, mood } = reactionFor(data.actions ?? []);
        setBubbles((bs) => [
          ...bs.map((b) => (b.id === myId ? { ...b, reactions: [emoji] } : b)),
          { id: uid(), role: "assistant", text: data.reply, reactions: [] },
        ]);
        flashMood(mood);
      } catch (err) {
        setBubbles((bs) => [
          ...bs.map((b) => (b.id === myId ? { ...b, reactions: ["😅"] } : b)),
          { id: uid(), role: "assistant", text: (err as Error).message, reactions: [], error: true },
        ]);
        flashMood("oops", 3500);
      } finally {
        setBusy(false);
      }
    },
    [busy, flashMood, react],
  );

  // A prompt handed over from the home page (?q=...).
  const handedOver = useRef(false);
  useEffect(() => {
    const q = params.get("q");
    if (!loaded || !q || handedOver.current) return;
    handedOver.current = true;
    router.replace("/agent");
    send(q);
  }, [loaded, params, router, send]);

  function newChat() {
    setHistory([]);
    setBubbles([]);
    flashMood("sleepy", 1800);
  }

  const empty = bubbles.length === 0;

  return (
    <div className="flex h-[calc(100dvh-56px-64px)] flex-col md:h-[calc(100dvh-16px)]">
      {/* header */}
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-4 md:px-6">
        {empty ? (
          <SilluAvatar size={30} />
        ) : (
          <div className="-my-3 h-16 w-16">
            <Sillu3D mood={mood} shadow={false} zoom={1.25} className="h-full w-full" />
          </div>
        )}
        <div className="flex-1 leading-tight">
          <p className="font-semibold">Sillu</p>
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <span className={`h-1.5 w-1.5 rounded-full ${busy ? "animate-pulse bg-accent-2" : "bg-success"}`} />
            {busy ? `${THINKING[step]}…` : "Your AI marketer · experts on call"}
          </p>
        </div>
        {!empty && (
          <button className="btn-ghost h-9 px-3 text-[13px]" onClick={newChat}>
            <RotateCcw size={14} />
            New chat
          </button>
        )}
      </div>

      {/* conversation */}
      <div className="flex-1 overflow-y-auto">
        {empty ? (
          <div className="relative mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center px-5 py-8">
            <div className="glow opacity-70" />
            <div className="relative h-[160px] w-[200px] md:h-[260px] md:w-[300px]">
              <Sillu3D mood={mood} greet className="h-full w-full" />
            </div>
            <h1 className="relative mt-2 text-center text-3xl font-semibold tracking-tight">Namaste! I&apos;m Sillu.</h1>
            <p className="relative mt-2 text-center text-muted">Tell me what your business needs. I&apos;ll handle it, or bring in the team.</p>
            <div className="relative mt-8 grid w-full gap-2.5 sm:grid-cols-2">
              {STARTERS.map((s, i) => (
                <motion.button
                  key={s.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05 }}
                  onClick={() => send(s.text)}
                  onMouseEnter={() => setMood("happy")}
                  onMouseLeave={() => setMood("idle")}
                  className={`card card-hover flex items-start gap-3 p-4 text-left ${i === STARTERS.length - 1 ? "sm:col-span-2" : ""}`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-surface-2">
                    <s.icon size={17} />
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{s.title}</span>
                    <span className="block text-sm text-muted">{s.text}</span>
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-7 px-4 py-8 md:px-6">
            <AnimatePresence initial={false}>
              {bubbles.map((b) => (
                <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}>
                  {b.role === "user" ? <UserMessage b={b} /> : <AssistantMessage b={b} onReact={(e) => {
                    const adding = !b.reactions.includes(e);
                    react(b.id, e, true);
                    if (adding) flashMood(e === "❤️" || e === "🙏" ? "love" : e === "😂" ? "happy" : "celebrate", 2400);
                  }} />}
                </motion.div>
              ))}
            </AnimatePresence>
            {busy && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
                <SilluAvatar size={28} />
                <div className="flex items-center gap-2 text-sm text-muted">
                  <span className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-ink/50"
                        animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </span>
                  {THINKING[step]}…
                </div>
              </motion.div>
            )}
            <div ref={end} />
          </div>
        )}
      </div>

      {/* composer */}
      <div className="shrink-0 px-3 pb-3 md:px-6 md:pb-5">
        <form
          className="mx-auto max-w-3xl rounded-[26px] border border-line-strong bg-surface p-2 shadow-[var(--shadow)] transition focus-within:border-ink/40 focus-within:shadow-[var(--shadow-lg)]"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <textarea
            ref={box}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            onFocus={() => mood === "idle" && flashMood("happy", 1200)}
            placeholder="Ask Sillu anything: plan, write, schedule, remind…"
            className="block max-h-[200px] w-full resize-none bg-transparent px-3 py-2.5 text-[16px] outline-none placeholder:text-muted"
          />
          <div className="flex items-center justify-between pl-3">
            <span className="hidden text-xs text-muted sm:block">Nothing is published without your OK</span>
            <button
              aria-label="Send"
              disabled={busy || !input.trim()}
              className="ml-auto grid h-10 w-10 place-items-center rounded-full bg-ink text-bg transition hover:scale-105 disabled:opacity-25"
            >
              <ArrowUp size={18} strokeWidth={2.5} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Reactions({ list, className = "" }: { list: string[]; className?: string }) {
  if (!list.length) return null;
  return (
    <div className={`flex gap-1 ${className}`}>
      {list.map((r) => (
        <motion.span
          key={r}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          className="grid h-7 min-w-7 place-items-center rounded-full border border-line bg-surface px-1.5 text-sm shadow-[var(--shadow-sm)]"
        >
          {r}
        </motion.span>
      ))}
    </div>
  );
}

function UserMessage({ b }: { b: Bubble }) {
  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="max-w-[85%] whitespace-pre-wrap rounded-[22px] rounded-br-md bg-surface-2 px-4 py-2.5 text-[15px]">{b.text}</div>
      <Reactions list={b.reactions} />
    </div>
  );
}

function AssistantMessage({ b, onReact }: { b: Bubble; onReact: (emoji: string) => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="group flex gap-3">
      <SilluAvatar size={28} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <div className={`md text-[15px] leading-relaxed ${b.error ? "rounded-xl bg-danger/10 px-3 py-2 text-danger" : ""}`}>
          <ReactMarkdown>{b.text}</ReactMarkdown>
        </div>
        <div className="mt-2 flex min-h-8 flex-wrap items-center gap-2">
          <Reactions list={b.reactions} />
          <div className="flex items-center gap-0.5 opacity-100 transition md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
            {OWNER_REACTIONS.map((e) => (
              <button
                key={e}
                aria-label={`React ${e}`}
                onClick={() => onReact(e)}
                className={`grid h-8 w-8 place-items-center rounded-full text-[15px] transition hover:scale-125 hover:bg-surface-2 ${b.reactions.includes(e) ? "bg-accent/30" : ""}`}
              >
                {e}
              </button>
            ))}
            <span className="mx-1 h-4 w-px bg-line-strong" />
            <button
              aria-label="Copy"
              onClick={async () => {
                await navigator.clipboard.writeText(b.text);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
