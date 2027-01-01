"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { CalendarClock, ImageIcon, Save, Sparkles, Wand2 } from "lucide-react";
import { api } from "@/components/api";
import CopyButton from "@/components/CopyButton";
import Page from "@/components/Page";

type Idea = {
  hook: string;
  caption: string;
  hashtags: string[];
  visual_idea: string;
  image_prompt: string;
  best_time_to_post: string;
};

const PLATFORMS = ["Instagram", "Facebook", "LinkedIn", "Google Business Profile", "WhatsApp Status", "YouTube Shorts", "X"];
const FORMATS = ["Single image", "Carousel", "Reel script", "Story", "Text post"];
const STATUS: Record<string, string> = {
  draft: "Saved as a draft",
  scheduled: "Scheduled",
  expert_review: "Sent to your SillyMedia expert",
  pending_approval: "Waiting in Approvals",
};

export default function CreatePage() {
  const [form, setForm] = useState({ platform: "Instagram", format: "Single image", goal: "More walk-in customers", topic: "", language: "", variants: 3 });
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setIdeas([]);
    try {
      const data = await api<{ variants: Idea[] }>("/api/generate/post", { ...form, language: form.language || undefined });
      setIdeas(data.variants);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: k === "variants" ? Number(e.target.value) : e.target.value });

  return (
    <Page wide title="Create a post" description="Tell Sillu what you want to say. You get ready-to-post options in your brand voice.">
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={generate} className="card h-fit space-y-4 lg:sticky lg:top-6">
          <div>
            <label className="label" htmlFor="platform">Platform</label>
            <div className="flex flex-wrap gap-1.5">
              {PLATFORMS.map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setForm({ ...form, platform: p })}
                  className={`h-8 rounded-full border px-3 text-[13px] transition ${form.platform === p ? "border-ink bg-ink text-bg" : "border-line-strong hover:bg-surface-2"}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="format">Format</label>
              <select id="format" className="field" value={form.format} onChange={set("format")}>
                {FORMATS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="variants">Options</label>
              <select id="variants" className="field" value={form.variants} onChange={set("variants")}>
                {[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="goal">Goal</label>
            <input id="goal" className="field" value={form.goal} onChange={set("goal")} />
          </div>
          <div>
            <label className="label" htmlFor="topic">What&apos;s it about?</label>
            <textarea id="topic" className="field min-h-28" required value={form.topic} onChange={set("topic")}
              placeholder="e.g. Lohri gift boxes, pre-orders open, 10% off till 12 Jan" />
          </div>
          <div>
            <label className="label" htmlFor="language">Language</label>
            <input id="language" className="field" placeholder="From your brand profile" value={form.language} onChange={set("language")} />
          </div>
          <button className="btn w-full" disabled={loading}>
            <Wand2 size={16} />
            {loading ? "Writing…" : "Generate"}
          </button>
          {error && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
        </form>

        <div className="space-y-4">
          {loading &&
            [0, 1, 2].slice(0, form.variants).map((i) => <div key={i} className="h-64 animate-pulse rounded-[20px] bg-surface-2" />)}
          {!loading && ideas.length === 0 && (
            <div className="flex h-full min-h-72 flex-col items-center justify-center rounded-[20px] border border-dashed border-line-strong p-8 text-center">
              <Sparkles className="text-muted" />
              <p className="mt-3 font-medium">Your options will appear here</p>
              <p className="mt-1 max-w-sm text-sm text-muted">Each one comes with a caption, hashtags, a visual idea, an image prompt and the best time to post.</p>
            </div>
          )}
          {ideas.map((idea, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <IdeaCard idea={idea} n={i + 1} platform={form.platform} />
            </motion.div>
          ))}
        </div>
      </div>
    </Page>
  );
}

function IdeaCard({ idea, n, platform }: { idea: Idea; n: number; platform: string }) {
  const [when, setWhen] = useState("");
  const [status, setStatus] = useState("");
  const tags = idea.hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ");

  async function save() {
    try {
      const { post } = await api<{ post: { status: string } }>("/api/posts", {
        platform,
        caption: idea.caption,
        hashtags: idea.hashtags,
        visualIdea: idea.visual_idea,
        imagePrompt: idea.image_prompt,
        scheduledFor: when ? new Date(when).toISOString() : undefined,
      });
      setStatus(STATUS[post.status] ?? "Saved");
    } catch (err) {
      setStatus((err as Error).message);
    }
  }

  return (
    <article className="card space-y-4">
      <div className="flex items-center justify-between">
        <span className="badge">Option {n}</span>
        <span className="text-xs text-muted">{idea.best_time_to_post}</span>
      </div>
      <p className="text-lg font-semibold leading-snug tracking-tight">{idea.hook}</p>
      <p className="whitespace-pre-wrap text-[15px] text-ink-2">{idea.caption}</p>
      <p className="text-sm text-muted">{tags}</p>
      <div className="rounded-2xl bg-surface-2 p-4 text-sm">
        <p className="flex items-center gap-2 font-medium"><ImageIcon size={15} /> Visual</p>
        <p className="mt-1 text-ink-2">{idea.visual_idea}</p>
        <details className="mt-2">
          <summary className="cursor-pointer text-muted">Image prompt</summary>
          <p className="mt-1 text-ink-2">{idea.image_prompt}</p>
        </details>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <CopyButton text={`${idea.caption}\n\n${tags}`} label="Copy caption" />
        <div className="flex items-center gap-2 rounded-full border border-line-strong px-3">
          <CalendarClock size={14} className="text-muted" />
          <input type="datetime-local" aria-label="Schedule time" className="h-9 bg-transparent text-[13px] outline-none" value={when} onChange={(e) => setWhen(e.target.value)} />
        </div>
        <button className="btn h-9 px-4 text-[13px]" onClick={save} disabled={!!status}>
          <Save size={14} />
          {when ? "Schedule" : "Save draft"}
        </button>
        {status && <span className="text-sm font-medium text-success">{status}</span>}
      </div>
    </article>
  );
}
