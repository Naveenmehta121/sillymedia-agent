import { Suspense } from "react";
import { listPosts, listReminders } from "@/lib/store";


const LABEL: Record<string, string> = {
  expert_review: "🤝 with expert",
  pending_approval: "✅ needs your OK",
  scheduled: "📅 scheduled",
  published: "🚀 published",
};

const fmt = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })
    : "No date";

export default function CalendarPage() {
  return (
    <Suspense fallback={<p className="text-sm text-black/50">Loading…</p>}>
      <CalendarPageContent />
    </Suspense>
  );
}

async function CalendarPageContent() {
  const [posts, reminders] = await Promise.all([listPosts(), listReminders()]);
  const scheduled = posts
    .filter((p) => p.status !== "draft")
    .sort((a, b) => (a.scheduledFor ?? "").localeCompare(b.scheduledFor ?? ""));
  const drafts = posts.filter((p) => p.status === "draft");
  const open = reminders.filter((r) => !r.done).sort((a, b) => a.dueAt.localeCompare(b.dueAt));

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-black">Content calendar</h1>

      <Section title={`Scheduled (${scheduled.length})`} empty="Nothing scheduled yet.">
        {scheduled.map((p) => (
          <li key={p.id} className="card">
            <div className="text-xs font-semibold uppercase text-black/50">
              {fmt(p.scheduledFor)} · {p.platform} · {LABEL[p.status]}
            </div>
            <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm">{p.caption}</p>
          </li>
        ))}
      </Section>

      <Section title={`Reminders (${open.length})`} empty="No open reminders.">
        {open.map((r) => (
          <li key={r.id} className="card flex items-center justify-between gap-3">
            <span className="text-sm">{r.text}</span>
            <span className="whitespace-nowrap text-xs text-black/50">
              {fmt(r.dueAt)} · {r.channel}
            </span>
          </li>
        ))}
      </Section>

      <Section title={`Drafts (${drafts.length})`} empty="No drafts.">
        {drafts.map((p) => (
          <li key={p.id} className="card">
            <div className="text-xs font-semibold uppercase text-black/50">{p.platform}</div>
            <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm">{p.caption}</p>
          </li>
        ))}
      </Section>
    </div>
  );
}

function Section({ title, empty, children }: { title: string; empty: string; children: React.ReactNode[] }) {
  return (
    <section>
      <h2 className="mb-3 font-bold">{title}</h2>
      {children.length ? <ul className="space-y-2">{children}</ul> : <p className="text-sm text-black/50">{empty}</p>}
    </section>
  );
}
