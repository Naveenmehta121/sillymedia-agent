"use client";
// The SillyMedia staff side of the hybrid model: review posts for
// done-with-you clients and answer expert requests.
// TODO: put this behind staff login once auth is added.
import { useEffect, useState } from "react";
import { ArrowRight, CornerUpLeft, Inbox, PlayCircle, Send } from "lucide-react";
import { api } from "@/components/api";
import Page from "@/components/Page";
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
    <Page wide title="Team desk" description="For SillyMedia staff: check posts before they reach the client, and answer what Sillu handed over.">
      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-sm font-medium text-muted">Posts to review · {posts.length}</h2>
          {posts.length === 0 && <Quiet text="Nothing to review." />}
          <div className="space-y-3">{posts.map((p) => <ReviewPost key={p.id} post={p} onDone={load} />)}</div>
        </section>
        <section>
          <h2 className="mb-3 text-sm font-medium text-muted">Open requests · {requests.length}</h2>
          {requests.length === 0 && <Quiet text="Inbox zero." />}
          <div className="space-y-3">{requests.map((r) => <AnswerRequest key={r.id} req={r} onDone={load} />)}</div>
        </section>
      </div>
    </Page>
  );
}

function Quiet({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-2 rounded-[20px] border border-dashed border-line-strong p-6 text-sm text-muted">
      <Inbox size={16} /> {text}
    </p>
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
      <p className="text-sm text-muted">{post.platform} · {when(post.scheduledFor)}</p>
      <textarea aria-label="Caption" className="field min-h-28" value={caption} onChange={(e) => setCaption(e.target.value)} />
      <input aria-label="Note for the client" className="field" placeholder="Note for the client (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => act("expert_pass")}>Send to client <ArrowRight size={15} /></button>
        <button className="btn-ghost" onClick={() => act("reject")}><CornerUpLeft size={15} /> Back to drafts</button>
        {error && <span className="text-sm text-danger">{error}</span>}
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
    <article className="card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span>{req.from === "agent" ? "Via Sillu" : "From client"} · {when(req.createdAt)}</span>
        <span className={`badge ${STATUS_LABEL[req.status].cls}`}>{STATUS_LABEL[req.status].text}</span>
      </div>
      <p className="font-medium">{req.request}</p>
      {req.context && <p className="text-sm text-muted">{req.context}</p>}
      <textarea aria-label="Reply" className="field min-h-24" placeholder="Reply to the client" value={response} onChange={(e) => setResponse(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <button className="btn-ghost" onClick={() => save("in_progress")}><PlayCircle size={15} /> Mark in progress</button>
        <button className="btn" onClick={() => save("resolved")} disabled={!response.trim()}><Send size={15} /> Reply & resolve</button>
        {error && <span className="text-sm text-danger">{error}</span>}
      </div>
    </article>
  );
}
