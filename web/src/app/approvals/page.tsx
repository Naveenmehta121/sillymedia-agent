"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, CornerUpLeft, Handshake, ImageIcon } from "lucide-react";
import { api } from "@/components/api";
import Page from "@/components/Page";
import Empty from "@/components/Empty";
import { type Post, when } from "@/components/types";

export default function ApprovalsPage() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [toast, setToast] = useState("");

  const load = () => api<{ posts: Post[] }>("/api/posts").then((d) => setPosts(d.posts));
  useEffect(() => {
    load();
  }, []);

  async function act(id: string, action: "approve" | "reject", caption: string) {
    try {
      await api(`/api/posts/${id}`, { action, caption }, "PATCH");
      setToast(action === "approve" ? "Approved. It's on the calendar." : "Moved back to drafts.");
    } catch (err) {
      setToast((err as Error).message);
    }
    setTimeout(() => setToast(""), 2500);
    load();
  }

  const waiting = (posts ?? []).filter((p) => p.status === "pending_approval");
  const withExpert = (posts ?? []).filter((p) => p.status === "expert_review");

  return (
    <Page wide title="Approvals" description="Nothing goes live without your OK. Edit anything before you approve it.">
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-bg shadow-[var(--shadow-lg)] md:bottom-8">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {posts && waiting.length === 0 && <Empty title="You're all caught up" body="When Sillu or an expert prepares a post for you, it lands here for a quick yes." />}

      <div className="grid gap-4 lg:grid-cols-2">
        <AnimatePresence>
          {waiting.map((p) => (
            <motion.div key={p.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}>
              <ApprovalCard post={p} onAct={act} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {withExpert.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-muted">
            <Handshake size={15} /> Being checked by a SillyMedia expert · {withExpert.length}
          </h2>
          <ul className="grid gap-2 md:grid-cols-2">
            {withExpert.map((p) => (
              <li key={p.id} className="card p-4">
                <p className="text-xs text-muted">{p.platform} · {when(p.scheduledFor)}</p>
                <p className="mt-1 line-clamp-2 text-sm">{p.caption}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  );
}

function ApprovalCard({ post, onAct }: { post: Post; onAct: (id: string, a: "approve" | "reject", caption: string) => void }) {
  const [caption, setCaption] = useState(post.caption);
  return (
    <article className="card space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="badge">{post.platform}</span>
        <span className="text-sm text-muted">{when(post.scheduledFor)}</span>
      </div>
      <textarea aria-label="Caption" className="field min-h-36 text-[15px] leading-relaxed" value={caption} onChange={(e) => setCaption(e.target.value)} />
      {post.hashtags.length > 0 && <p className="text-sm text-muted">{post.hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ")}</p>}
      {post.visualIdea && (
        <p className="flex gap-2 text-sm text-ink-2"><ImageIcon size={15} className="mt-0.5 shrink-0 text-muted" />{post.visualIdea}</p>
      )}
      {post.expertNote && (
        <p className="flex gap-2 rounded-2xl bg-success/10 p-3 text-sm">
          <Handshake size={15} className="mt-0.5 shrink-0 text-success" />
          <span><b className="font-medium">Expert note:</b> {post.expertNote}</span>
        </p>
      )}
      <div className="flex gap-2 border-t border-line pt-4">
        <button className="btn flex-1 sm:flex-none" onClick={() => onAct(post.id, "approve", caption)}>
          <Check size={16} /> Approve
        </button>
        <button className="btn-ghost" onClick={() => onAct(post.id, "reject", caption)}>
          <CornerUpLeft size={15} /> Back to drafts
        </button>
      </div>
    </article>
  );
}
