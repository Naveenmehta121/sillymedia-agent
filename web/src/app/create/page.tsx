"use client";
import { useState } from "react";
import { api } from "@/components/api";
import CopyButton from "@/components/CopyButton";

type Idea = {
  hook: string;
  caption: string;
  hashtags: string[];
  visual_idea: string;
  image_prompt: string;
  best_time_to_post: string;
};

export default function CreatePage() {
  const [form, setForm] = useState({
    platform: "Instagram",
    format: "Single image",
    goal: "More walk-in customers",
    topic: "",
    language: "",
    variants: 3,
  });
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<Record<number, string>>({});

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setIdeas([]);
    setSaved({});
    try {
      const data = await api<{ variants: Idea[] }>("/api/generate/post", {
        ...form,
        language: form.language || undefined,
      });
      setIdeas(data.variants);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function save(i: number, when: string) {
    const idea = ideas[i];
    try {
      const { post } = await api<{ post: { status: string } }>("/api/posts", {
        platform: form.platform,
        caption: idea.caption,
        hashtags: idea.hashtags,
        visualIdea: idea.visual_idea,
        imagePrompt: idea.image_prompt,
        scheduledFor: when ? new Date(when).toISOString() : undefined,
      });
      const label: Record<string, string> = {
        draft: "Saved as draft 📝",
        scheduled: "Scheduled 🎉",
        expert_review: "Sent to your SillyMedia expert 🤝",
        pending_approval: "Waiting in Approvals ✅",
      };
      setSaved({ ...saved, [i]: label[post.status] ?? "Saved" });
    } catch (err) {
      setSaved({ ...saved, [i]: (err as Error).message });
    }
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: k === "variants" ? Number(e.target.value) : e.target.value });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black">Create a post</h1>
        <p className="text-sm text-black/60">Tell us what you want to say. We&apos;ll write it in your brand voice.</p>
      </header>

      <form onSubmit={generate} className="card grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Platform</label>
          <select className="field" value={form.platform} onChange={set("platform")}>
            {["Instagram", "Facebook", "LinkedIn", "Google Business Profile", "WhatsApp Status", "YouTube Shorts", "X (Twitter)"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Format</label>
          <select className="field" value={form.format} onChange={set("format")}>
            {["Single image", "Carousel", "Reel / short video script", "Story", "Text post"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Goal</label>
          <input className="field" value={form.goal} onChange={set("goal")} />
        </div>
        <div>
          <label className="label">Language (optional)</label>
          <input className="field" placeholder="Uses brand profile if empty" value={form.language} onChange={set("language")} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">What&apos;s the post about?</label>
          <textarea
            className="field min-h-24"
            placeholder="e.g. Diwali hamper pre-orders open, 10% off till 25 Oct, corporate bulk orders welcome"
            value={form.topic}
            onChange={set("topic")}
            required
          />
        </div>
        <div className="flex items-end gap-3 sm:col-span-2">
          <div className="w-32">
            <label className="label">Options</label>
            <select className="field" value={form.variants} onChange={set("variants")}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
          <button className="btn" disabled={loading}>
            {loading ? "Writing…" : "Generate"}
          </button>
        </div>
        {error && <p className="text-sm text-red-700 sm:col-span-2">{error}</p>}
      </form>

      <div className="grid gap-4 lg:grid-cols-2">
        {ideas.map((idea, i) => (
          <IdeaCard key={i} idea={idea} status={saved[i]} onSave={(when) => save(i, when)} />
        ))}
      </div>
    </div>
  );
}

function IdeaCard({ idea, status, onSave }: { idea: Idea; status?: string; onSave: (when: string) => void }) {
  const [when, setWhen] = useState("");
  const full = `${idea.caption}\n\n${idea.hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ")}`;
  return (
    <article className="card space-y-3">
      <p className="font-bold">{idea.hook}</p>
      <p className="whitespace-pre-wrap text-sm">{idea.caption}</p>
      <p className="text-sm text-blue-800">{idea.hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ")}</p>
      <details className="text-sm">
        <summary className="cursor-pointer font-semibold">Visual &amp; image prompt</summary>
        <p className="mt-2"><b>Visual:</b> {idea.visual_idea}</p>
        <p className="mt-2"><b>Image prompt:</b> {idea.image_prompt}</p>
      </details>
      <p className="text-xs text-black/60">🕒 {idea.best_time_to_post}</p>
      <div className="flex flex-wrap items-center gap-2 border-t border-black/10 pt-3">
        <CopyButton text={full} />
        <input type="datetime-local" className="field w-auto" value={when} onChange={(e) => setWhen(e.target.value)} />
        <button className="btn-ghost" onClick={() => onSave(when)} disabled={!!status}>
          {when ? "Schedule" : "Save draft"}
        </button>
        {status && <span className="text-xs text-black/60">{status}</span>}
      </div>
    </article>
  );
}
