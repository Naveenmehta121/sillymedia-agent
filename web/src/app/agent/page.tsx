"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "@/components/api";
import Sillu, { type Mood } from "@/components/Sillu";

// Full API history (includes tool calls); sent back each turn, never edited.
type ApiMessage = { role: "user" | "assistant" | "system"; content: unknown };
type Bubble = { id: string; role: "user" | "assistant"; text: string; reactions: string[] };

const STORAGE_KEY = "sillu-chat-v1";
const OWNER_REACTIONS = ["❤️", "😂", "🔥", "👍", "🙏"];

const STARTERS = [
  { emoji: "🗓️", text: "Plan 8 Instagram posts for next month and save them as drafts" },
  { emoji: "🪔", text: "Write a festive offer post and schedule it for Friday 7pm" },
  { emoji: "⏰", text: "Remind me every Monday at 10am to shoot one reel" },
  { emoji: "⭐", text: "Someone left a 2-star review saying delivery was late. Draft a reply." },
  { emoji: "🤝", text: "I need a professional product shoot. Can a SillyMedia expert help?" },
];

const THINKING_LINES = [
  "Soch raha hoon… 🤔",
  "Brewing ideas ☕",
  "Checking your calendar 📅",
  "Finding the perfect hook 🪝",
  "Almost there ✨",
];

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

export default function AgentPage() {
  const [history, setHistory] = useState<ApiMessage[]>([]);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mood, setMood] = useState<Mood>("idle");
  const [thinkingLine, setThinkingLine] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const moodTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Restore the chat after a refresh.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved) {
        setHistory(saved.history ?? []);
        setBubbles(saved.bubbles ?? []);
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify({ history, bubbles }));
  }, [history, bubbles, loaded]);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [bubbles, busy]);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setThinkingLine((n) => (n + 1) % THINKING_LINES.length), 2200);
    return () => clearInterval(t);
  }, [busy]);

  function flashMood(m: Mood, ms = 2800) {
    clearTimeout(moodTimer.current);
    setMood(m);
    moodTimer.current = setTimeout(() => setMood("idle"), ms);
  }

  function react(id: string, emoji: string, mine: boolean) {
    setBubbles((bs) =>
      bs.map((b) => {
        if (b.id !== id) return b;
        const has = b.reactions.includes(emoji);
        return { ...b, reactions: has && mine ? b.reactions.filter((r) => r !== emoji) : has ? b.reactions : [...b.reactions, emoji] };
      }),
    );
  }

  async function send(text: string) {
    if (!text.trim() || busy) return;
    const next = [...history, { role: "user" as const, content: text }];
    const myId = uid();
    setBubbles((b) => [...b, { id: myId, role: "user", text, reactions: [] }]);
    setInput("");
    setBusy(true);
    setThinkingLine(0);
    clearTimeout(moodTimer.current);
    setMood("thinking");
    // Sillu "sees" the message right away.
    setTimeout(() => react(myId, "👀", false), 350);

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
        { id: uid(), role: "assistant", text: `Oops! ${(err as Error).message}`, reactions: [] },
      ]);
      flashMood("oops", 3500);
    } finally {
      setBusy(false);
    }
  }

  function clearChat() {
    setHistory([]);
    setBubbles([]);
    flashMood("sleepy", 2000);
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col md:h-[calc(100vh-4rem)]">
      <header className="mb-3 flex items-center gap-3">
        <Sillu mood={mood} size={72} />
        <div className="flex-1">
          <h1 className="text-2xl font-black leading-tight">Sillu</h1>
          <p className="text-sm text-black/60">
            {busy ? THINKING_LINES[thinkingLine] : "Your marketing buddy. Drafts, schedules, reminds, and calls in the humans when needed."}
          </p>
        </div>
        {bubbles.length > 0 && (
          <button className="btn-ghost text-xs" onClick={clearChat}>
            New chat
          </button>
        )}
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto rounded-3xl border-2 border-brand-ink/10 bg-gradient-to-b from-[#fff8d6] to-white p-4">
        {bubbles.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <Sillu mood="happy" size={120} />
            <div>
              <p className="text-lg font-bold">Namaste! I&apos;m Sillu 👋</p>
              <p className="text-sm text-black/60">What should we make today?</p>
            </div>
            <div className="grid w-full max-w-2xl gap-2 sm:grid-cols-2">
              {STARTERS.map((s) => (
                <button
                  key={s.text}
                  onClick={() => send(s.text)}
                  className="flex items-start gap-2 rounded-2xl border-2 border-brand-ink/10 bg-white px-3 py-2 text-left text-sm hover:-translate-y-0.5 hover:border-brand-ink/40 hover:shadow-sm"
                >
                  <span className="text-lg">{s.emoji}</span>
                  <span>{s.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {bubbles.map((b) =>
          b.role === "user" ? (
            <div key={b.id} className="bubble-in flex justify-end">
              <div className="relative max-w-[85%]">
                <div className="whitespace-pre-wrap rounded-3xl rounded-br-md bg-brand-ink px-4 py-2.5 text-sm text-white">{b.text}</div>
                <Reactions list={b.reactions} align="left" />
              </div>
            </div>
          ) : (
            <div key={b.id} className="bubble-in group flex items-end gap-2">
              <Sillu mood="idle" size={32} className="shrink-0" />
              <div className="relative max-w-[85%]">
                <div className="whitespace-pre-wrap rounded-3xl rounded-bl-md border-2 border-brand-ink/10 bg-white px-4 py-2.5 text-sm">
                  {b.text}
                </div>
                <Reactions list={b.reactions} align="right" />
                <div className="absolute -bottom-3 left-3 flex gap-0.5 rounded-full border border-black/10 bg-white px-1 py-0.5 opacity-0 shadow-sm transition group-hover:opacity-100 focus-within:opacity-100">
                  {OWNER_REACTIONS.map((e) => (
                    <button
                      key={e}
                      aria-label={`React ${e}`}
                      className={`rounded-full px-1 text-sm hover:scale-125 ${b.reactions.includes(e) ? "bg-brand/40" : ""}`}
                      onClick={() => {
                        const adding = !b.reactions.includes(e);
                        react(b.id, e, true);
                        if (adding) flashMood(e === "❤️" || e === "🙏" ? "love" : e === "😂" ? "happy" : "celebrate", 2200);
                      }}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ),
        )}

        {busy && (
          <div className="bubble-in flex items-end gap-2">
            <Sillu mood="thinking" size={32} className="shrink-0" />
            <div className="sillu-think flex gap-1 rounded-3xl rounded-bl-md border-2 border-brand-ink/10 bg-white px-4 py-3">
              <span /> <span /> <span />
            </div>
          </div>
        )}
        <div ref={end} />
      </div>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          className="field flex-1 rounded-full px-4 py-3"
          placeholder="Ask Sillu anything: plan, write, schedule, remind…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => mood === "idle" && flashMood("happy", 1200)}
        />
        <button className="btn rounded-full px-5" disabled={busy || !input.trim()}>
          Send ➤
        </button>
      </form>
    </div>
  );
}

function Reactions({ list, align }: { list: string[]; align: "left" | "right" }) {
  if (!list.length) return null;
  return (
    <div className={`absolute -bottom-3 ${align === "left" ? "-left-2" : "-right-2"} flex gap-0.5`}>
      {list.map((r) => (
        <span key={r} className="reaction-pop rounded-full border border-black/10 bg-white px-1.5 text-sm shadow-sm">
          {r}
        </span>
      ))}
    </div>
  );
}
