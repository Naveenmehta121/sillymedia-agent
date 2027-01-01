"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "@/components/api";

// Full API history (includes tool calls); sent back each turn, never edited.
type ApiMessage = { role: "user" | "assistant" | "system"; content: unknown };
type Bubble = { role: "user" | "assistant"; text: string };

const STARTERS = [
  "Plan 8 Instagram posts for next month and save them as drafts",
  "Write a Diwali offer post and schedule it for Friday 7pm",
  "Remind me every Monday to shoot one reel",
  "Someone left a 2-star review saying delivery was late. Draft a reply.",
];

export default function AgentPage() {
  const [history, setHistory] = useState<ApiMessage[]>([]);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth" }), [bubbles, busy]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    const next = [...history, { role: "user" as const, content: text }];
    setBubbles((b) => [...b, { role: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const data = await api<{ reply: string; messages: ApiMessage[] }>("/api/agent", {
        messages: next,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      setHistory(data.messages);
      setBubbles((b) => [...b, { role: "assistant", text: data.reply }]);
    } catch (err) {
      setBubbles((b) => [...b, { role: "assistant", text: `⚠️ ${(err as Error).message}` }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <header className="mb-4">
        <h1 className="text-2xl font-black">Silly Agent</h1>
        <p className="text-sm text-black/60">Your marketing manager on chat. It can draft, schedule and remind.</p>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-black/10 bg-white p-4">
        {bubbles.length === 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {STARTERS.map((s) => (
              <button key={s} onClick={() => send(s)} className="btn-ghost justify-start text-left">
                {s}
              </button>
            ))}
          </div>
        )}
        {bubbles.map((b, i) => (
          <div key={i} className={`flex ${b.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm ${
                b.role === "user" ? "bg-brand-ink text-white" : "bg-black/5"
              }`}
            >
              {b.text}
            </div>
          </div>
        ))}
        {busy && <div className="text-sm text-black/50">Working on it…</div>}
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
          className="field flex-1"
          placeholder="Ask anything: plan, write, schedule, remind…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn" disabled={busy || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
