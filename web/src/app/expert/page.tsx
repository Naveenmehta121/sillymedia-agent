"use client";
import { useEffect, useState } from "react";
import { api } from "@/components/api";
import Sillu from "@/components/Sillu";
import { type ExpertRequest, STATUS_LABEL, when } from "@/components/types";

const IDEAS = ["Plan a product photo shoot", "Set up Meta ads for ₹5,000", "Handle an angry customer on Instagram", "Design a new logo / menu card"];

export default function ExpertPage() {
  const [requests, setRequests] = useState<ExpertRequest[]>([]);
  const [request, setRequest] = useState("");
  const [context, setContext] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const load = () => api<{ requests: ExpertRequest[] }>("/api/expert").then((d) => setRequests(d.requests));
  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api("/api/expert", { request, context: context || undefined });
      setRequest("");
      setContext("");
      setSent(true);
      setTimeout(() => setSent(false), 3000);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <header className="flex items-center gap-3">
        <Sillu mood={sent ? "celebrate" : "happy"} size={64} />
        <div>
          <h1 className="text-2xl font-black">Ask a human expert</h1>
          <p className="text-sm text-black/60">
            Sillu handles the daily work. For the big stuff, the SillyMedia team steps in, usually within one working day.
          </p>
        </div>
      </header>

      <form onSubmit={submit} className="card space-y-3">
        <div className="flex flex-wrap gap-2">
          {IDEAS.map((i) => (
            <button type="button" key={i} className="btn-ghost rounded-full text-xs" onClick={() => setRequest(i)}>
              {i}
            </button>
          ))}
        </div>
        <div>
          <label className="label">What do you need?</label>
          <textarea className="field min-h-20" value={request} onChange={(e) => setRequest(e.target.value)} required />
        </div>
        <div>
          <label className="label">Anything we should know? (optional)</label>
          <input className="field" placeholder="Deadline, budget, links…" value={context} onChange={(e) => setContext(e.target.value)} />
        </div>
        <div className="flex items-center gap-3">
          <button className="btn">🤝 Send to the team</button>
          {sent && <span className="text-sm font-semibold">Sent! An expert will reply here.</span>}
          {error && <span className="text-sm text-red-700">{error}</span>}
        </div>
      </form>

      <section className="space-y-2">
        <h2 className="font-bold">Your requests</h2>
        {requests.length === 0 && <p className="text-sm text-black/50">No requests yet.</p>}
        {[...requests].reverse().map((r) => (
          <article key={r.id} className="card space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-black/50">
              <span>
                {r.from === "agent" ? "💬 Via Sillu" : "🙋 You asked"} · {when(r.createdAt)}
              </span>
              <span className="font-semibold text-black/70">{STATUS_LABEL[r.status]}</span>
            </div>
            <p className="text-sm font-medium">{r.request}</p>
            {r.response && (
              <p className="whitespace-pre-wrap rounded-xl bg-green-50 p-3 text-sm text-green-900">
                <b>SillyMedia team:</b> {r.response}
              </p>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
