"use client";
// The SillyMedia staff side of the hybrid model: review posts for
// done-with-you clients and answer expert requests.
// TODO: put this behind staff login once auth is added.
import { useEffect, useState } from "react";
import { api } from "@/components/api";
import { type ExpertRequest, type Post, STATUS_LABEL, when } from "@/components/types";

export default function DeskPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [requests, setRequests] = useState<ExpertRequest[]>([]);

  const load = () => {
    api<{ posts: Post[] }>("/api/posts").then((d) => setPosts(d.posts.filter((p) => p.status === "expert_review")));
    api<{ requests: ExpertRequest[] }>("/api/expert").then((d) => setRequests(d.requests.filter((r) => r.status !== "resolved")));
  };
  useEffect(load, []);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-black">🧑‍💼 Team desk</h1>
        <p className="text-sm text-black/60">
          For SillyMedia staff: check posts before they reach the client, and answer requests Sillu couldn&apos;t handle.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-bold">Posts to review ({posts.length})</h2>
        {posts.length === 0 && <p className="text-sm text-black/50">Nothing to review.</p>}
        {posts.map((p) => (
          <ReviewPost key={p.id} post={p} onDone={load} />
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="font-bold">Open requests ({requests.length})</h2>
        {requests.length === 0 && <p className="text-sm text-black/50">Inbox zero. 🎉</p>}
        {requests.map((r) => (
          <AnswerRequest key={r.id} req={r} onDone={load} />
        ))}
      </section>
    </div>
  );
}

function ReviewPost({ post, onDone }: { post: Post; onDone: () => void }) {
  const [caption, setCaption] = useState(post.caption);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  async function act(action: "expert_pass" | "reject") {
    try {
      await api(`/api/posts/${post.id}`, { action, caption, expertNote: note || undefined }, "PATCH");
      onDone();
    } catch (err) {
      setError((err as Error).message);
    }
  }
  return (
    <article className="card space-y-3">
      <div className="text-xs font-semibold uppercase text-black/50">
        {post.platform} · {when(post.scheduledFor)}
      </div>
      <textarea className="field min-h-28" value={caption} onChange={(e) => setCaption(e.target.value)} />
      <input className="field" placeholder="Note for the client (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex gap-2">
        <button className="btn" onClick={() => act("expert_pass")}>
          Looks good → send to client
        </button>
        <button className="btn-ghost" onClick={() => act("reject")}>
          Back to drafts
        </button>
        {error && <span className="text-sm text-red-700">{error}</span>}
      </div>
    </article>
  );
}

function AnswerRequest({ req, onDone }: { req: ExpertRequest; onDone: () => void }) {
  const [response, setResponse] = useState(req.response ?? "");
  const [error, setError] = useState("");
  async function save(status: ExpertRequest["status"]) {
    try {
      await api(`/api/expert/${req.id}`, { status, response: response || undefined }, "PATCH");
      onDone();
    } catch (err) {
      setError((err as Error).message);
    }
  }
  return (
    <article className="card space-y-2">
      <div className="flex justify-between text-xs text-black/50">
        <span>
          {req.from === "agent" ? "Via Sillu" : "From client"} · {when(req.createdAt)}
        </span>
        <span>{STATUS_LABEL[req.status]}</span>
      </div>
      <p className="text-sm font-medium">{req.request}</p>
      {req.context && <p className="text-xs text-black/60">Context: {req.context}</p>}
      <textarea className="field min-h-20" placeholder="Reply to the client" value={response} onChange={(e) => setResponse(e.target.value)} />
      <div className="flex gap-2">
        <button className="btn-ghost" onClick={() => save("in_progress")}>
          Mark in progress
        </button>
        <button className="btn" onClick={() => save("resolved")} disabled={!response.trim()}>
          Send reply & resolve
        </button>
        {error && <span className="text-sm text-red-700">{error}</span>}
      </div>
    </article>
  );
}
