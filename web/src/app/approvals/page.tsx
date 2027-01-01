"use client";
import { useEffect, useState } from "react";
import { api } from "@/components/api";
import Sillu, { type Mood } from "@/components/Sillu";
import { type Post, when } from "@/components/types";

export default function ApprovalsPage() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [mood, setMood] = useState<Mood>("idle");
  const [toast, setToast] = useState("");

  const load = () => api<{ posts: Post[] }>("/api/posts").then((d) => setPosts(d.posts));
  useEffect(() => {
    load();
  }, []);

  async function act(id: string, action: "approve" | "reject", caption: string) {
    try {
      await api(`/api/posts/${id}`, { action, caption }, "PATCH");
      setToast(action === "approve" ? "Approved! It's on the calendar 🎉" : "Sent back to drafts 👍");
      setMood(action === "approve" ? "celebrate" : "happy");
    } catch (err) {
      setToast((err as Error).message);
      setMood("oops");
    }
    setTimeout(() => setMood("idle"), 2500);
    load();
  }

  const waiting = (posts ?? []).filter((p) => p.status === "pending_approval");
  const withExpert = (posts ?? []).filter((p) => p.status === "expert_review");

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-3">
        <Sillu mood={waiting.length === 0 && posts ? "sleepy" : mood} size={64} />
        <div>
          <h1 className="text-2xl font-black">Approvals</h1>
          <p className="text-sm text-black/60">
            Nothing goes live without your OK. {toast && <span className="font-semibold text-black">{toast}</span>}
          </p>
        </div>
      </header>

      {posts && waiting.length === 0 && (
        <p className="card text-sm text-black/60">All caught up! Sillu will drop new posts here for you to check. 💤</p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {waiting.map((p) => (
          <ApprovalCard key={p.id} post={p} onAct={act} />
        ))}
      </div>

      {withExpert.length > 0 && (
        <section>
          <h2 className="mb-2 font-bold">🤝 Being checked by a SillyMedia expert ({withExpert.length})</h2>
          <ul className="space-y-2">
            {withExpert.map((p) => (
              <li key={p.id} className="card text-sm">
                <span className="text-xs font-semibold uppercase text-black/50">
                  {p.platform} · {when(p.scheduledFor)}
                </span>
                <p className="mt-1 line-clamp-2">{p.caption}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ApprovalCard({ post, onAct }: { post: Post; onAct: (id: string, a: "approve" | "reject", caption: string) => void }) {
  const [caption, setCaption] = useState(post.caption);
  return (
    <article className="card space-y-3">
      <div className="text-xs font-semibold uppercase text-black/50">
        {post.platform} · goes out {when(post.scheduledFor)}
      </div>
      <textarea className="field min-h-32" value={caption} onChange={(e) => setCaption(e.target.value)} />
      <p className="text-sm text-blue-800">{post.hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ")}</p>
      {post.visualIdea && <p className="text-xs text-black/60">🎨 {post.visualIdea}</p>}
      {post.expertNote && (
        <p className="rounded-lg bg-green-50 p-2 text-xs text-green-900">🤝 Expert note: {post.expertNote}</p>
      )}
      <div className="flex gap-2 border-t border-black/10 pt-3">
        <button className="btn" onClick={() => onAct(post.id, "approve", caption)}>
          ✅ Approve
        </button>
        <button className="btn-ghost" onClick={() => onAct(post.id, "reject", caption)}>
          Send back to drafts
        </button>
      </div>
    </article>
  );
}
