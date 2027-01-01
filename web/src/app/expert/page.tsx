"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Bot, Camera, Megaphone, MessageSquareWarning, Palette, Send, User } from "lucide-react";
import { api } from "@/components/api";
import Page from "@/components/Page";
import Empty from "@/components/Empty";
import { type ExpertRequest, STATUS_LABEL, when } from "@/components/types";

const IDEAS = [
  { icon: Camera, text: "Plan a product photo shoot" },
  { icon: Megaphone, text: "Set up Meta ads for ₹5,000" },
  { icon: MessageSquareWarning, text: "Handle an angry customer on Instagram" },
  { icon: Palette, text: "Design a new menu card" },
];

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
    <Page title="Ask an expert" description="Sillu handles the daily work. For shoots, ads, design or a tricky customer, a SillyMedia expert steps in, usually within one working day.">
      <form onSubmit={submit} className="card space-y-4">
        <div className="flex flex-wrap gap-2">
          {IDEAS.map((i) => (
            <button type="button" key={i.text} className="chip" onClick={() => setRequest(i.text)}>
              <i.icon size={14} /> {i.text}
            </button>
          ))}
        </div>
        <div>
          <label className="label" htmlFor="request">What do you need?</label>
          <textarea id="request" className="field min-h-24" value={request} onChange={(e) => setRequest(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="context">Anything we should know?</label>
          <input id="context" className="field" placeholder="Deadline, budget, links" value={context} onChange={(e) => setContext(e.target.value)} />
        </div>
        <div className="flex items-center gap-3">
          <button className="btn"><Send size={15} /> Send to the team</button>
          {sent && <span className="text-sm font-medium text-success">Sent. An expert will reply here.</span>}
          {error && <span className="text-sm text-danger">{error}</span>}
        </div>
      </form>

      <h2 className="mb-3 mt-10 text-sm font-medium text-muted">Your requests</h2>
      {requests.length === 0 ? (
        <Empty title="No requests yet" body="Ask for anything above, or just tell Sillu in chat that you need a human." />
      ) : (
        <ul className="space-y-3">
          {[...requests].reverse().map((r, i) => (
            <motion.li key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
                <span className="flex items-center gap-1.5">
                  {r.from === "agent" ? <Bot size={14} /> : <User size={14} />}
                  {r.from === "agent" ? "Via Sillu" : "You asked"} · {when(r.createdAt)}
                </span>
                <span className={`badge ${STATUS_LABEL[r.status].cls}`}>{STATUS_LABEL[r.status].text}</span>
              </div>
              <p className="font-medium">{r.request}</p>
              {r.response && (
                <div className="rounded-2xl bg-surface-2 p-4 text-[15px]">
                  <p className="mb-1 text-xs font-medium text-muted">SillyMedia team</p>
                  <p className="whitespace-pre-wrap">{r.response}</p>
                </div>
              )}
            </motion.li>
          ))}
        </ul>
      )}
    </Page>
  );
}
