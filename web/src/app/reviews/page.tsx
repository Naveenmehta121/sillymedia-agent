"use client";
import { useState } from "react";
import { api } from "@/components/api";
import CopyButton from "@/components/CopyButton";

type Reply = {
  sentiment: "positive" | "mixed" | "negative";
  reply: string;
  needs_owner_attention: boolean;
  internal_note: string;
};

export default function ReviewsPage() {
  const [reviewer, setReviewer] = useState("");
  const [stars, setStars] = useState(5);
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
    <div className="max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-black">Reply to Google reviews</h1>
        <p className="text-sm text-black/60">
          Paste a review for now. Once your Google Business Profile is connected, new reviews will show up here on
          their own.
        </p>
      </header>

      <form onSubmit={go} className="card space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Reviewer name</label>
            <input className="field" value={reviewer} onChange={(e) => setReviewer(e.target.value)} placeholder="Priya S." />
          </div>
          <div>
            <label className="label">Stars</label>
            <div className="flex gap-1 pt-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setStars(n)}
                  className={`text-2xl ${n <= stars ? "text-amber-500" : "text-black/20"}`}
                  aria-label={`${n} stars`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
        </div>
        <div>
          <label className="label">Review</label>
          <textarea className="field min-h-28" value={text} onChange={(e) => setText(e.target.value)} required />
        </div>
        <button className="btn" disabled={loading}>
          {loading ? "Writing…" : "Draft reply"}
        </button>
        {error && <p className="text-sm text-red-700">{error}</p>}
      </form>

      {result && (
        <section className="card space-y-3">
          <span
            className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
              result.sentiment === "positive"
                ? "bg-green-100 text-green-800"
                : result.sentiment === "mixed"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-red-100 text-red-800"
            }`}
          >
            {result.sentiment}
          </span>
          <p className="whitespace-pre-wrap">{result.reply}</p>
          <CopyButton text={result.reply} />
          {result.needs_owner_attention && result.internal_note && (
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              <b>For you:</b> {result.internal_note}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
