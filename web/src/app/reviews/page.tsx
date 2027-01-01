"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle, MessageSquareReply, Star } from "lucide-react";
import { api } from "@/components/api";
import CopyButton from "@/components/CopyButton";
import Page from "@/components/Page";

type Reply = { sentiment: "positive" | "mixed" | "negative"; reply: string; needs_owner_attention: boolean; internal_note: string };

const TONE = {
  positive: "bg-success/12 text-success",
  mixed: "bg-warn/12 text-warn",
  negative: "bg-danger/12 text-danger",
};

export default function ReviewsPage() {
  const [reviewer, setReviewer] = useState("");
  const [stars, setStars] = useState(5);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [result, setResult] = useState<Reply | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      setResult(await api<Reply>("/api/generate/review-reply", { reviewer, stars, text }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Page title="Review replies" description="Paste a Google review and get a reply that sounds like you. Live review sync arrives once Google Business Profile is connected.">
      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={go} className="card space-y-4">
          <div>
            <label className="label" htmlFor="reviewer">Reviewer</label>
            <input id="reviewer" className="field" value={reviewer} onChange={(e) => setReviewer(e.target.value)} placeholder="Priya S." />
          </div>
          <div>
            <span className="label">Rating</span>
            <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} aria-label={`${n} stars`} onClick={() => setStars(n)} onMouseEnter={() => setHover(n)} className="p-1 transition hover:scale-110">
                  <Star size={26} className={n <= (hover || stars) ? "fill-accent text-accent" : "text-line-strong"} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="review">Review</label>
            <textarea id="review" className="field min-h-36" value={text} onChange={(e) => setText(e.target.value)} required placeholder="Paste the review here" />
          </div>
          <button className="btn w-full" disabled={loading}>
            <MessageSquareReply size={16} />
            {loading ? "Writing…" : "Draft reply"}
          </button>
          {error && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
        </form>

        <div>
          {loading && <div className="h-64 animate-pulse rounded-[20px] bg-surface-2" />}
          {!loading && !result && (
            <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-[20px] border border-dashed border-line-strong p-8 text-center text-sm text-muted">
              The reply shows up here, with a private note if something needs your attention.
            </div>
          )}
          {result && (
            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card space-y-4">
              <span className={`badge capitalize ${TONE[result.sentiment]}`}>{result.sentiment}</span>
              <p className="whitespace-pre-wrap text-[16px] leading-relaxed">{result.reply}</p>
              <CopyButton text={result.reply} label="Copy reply" />
              {result.needs_owner_attention && result.internal_note && (
                <p className="flex gap-2 rounded-2xl bg-warn/10 p-4 text-sm">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0 text-warn" />
                  <span><b className="font-medium">For you:</b> {result.internal_note}</span>
                </p>
              )}
            </motion.section>
          )}
        </div>
      </div>
    </Page>
  );
}
