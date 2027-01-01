import { Suspense } from "react";
import Link from "next/link";
import { Bell, FileText, Plus } from "lucide-react";
import { listPosts, listReminders, getSettings } from "@/lib/store";
import Page from "@/components/Page";
import Empty from "@/components/Empty";

const LABEL: Record<string, { text: string; cls: string }> = {
  expert_review: { text: "With expert", cls: "bg-accent-3/12 text-accent-3" },
  pending_approval: { text: "Needs your OK", cls: "bg-accent-2/15 text-accent-2" },
  scheduled: { text: "Scheduled", cls: "bg-success/12 text-success" },
  published: { text: "Published", cls: "bg-surface-3 text-ink-2" },
};

export default function CalendarPage() {
  return (
    <Page
      wide
      title="Calendar"
      description="Everything going out, waiting for approval, and due."
      actions={
        <Link href="/create" className="btn">
          <Plus size={16} /> New post
        </Link>
      }
    >
      <Suspense fallback={<div className="h-64 animate-pulse rounded-[20px] bg-surface-2" />}>
        <Agenda />
      </Suspense>
    </Page>
  );
}

async function Agenda() {
  const [posts, reminders, settings] = await Promise.all([listPosts(), listReminders(), getSettings()]);
  const tz = settings.timezone;
  const dayKey = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date(iso));
  const time = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { timeZone: tz, hour: "numeric", minute: "2-digit" });

  type Item = { at: string; kind: "post" | "reminder"; id: string; title: string; meta: string; status?: string };
  const items: Item[] = [
    ...posts
      .filter((p) => p.status !== "draft" && p.scheduledFor)
      .map((p) => ({ at: p.scheduledFor!, kind: "post" as const, id: p.id, title: p.caption.split("\n")[0], meta: p.platform, status: p.status })),
    ...reminders.filter((r) => !r.done).map((r) => ({ at: r.dueAt, kind: "reminder" as const, id: r.id, title: r.text, meta: `Reminder · ${r.channel}` })),
  ].sort((a, b) => a.at.localeCompare(b.at));

  const days = new Map<string, Item[]>();
  for (const it of items) {
    const k = dayKey(it.at);
    days.set(k, [...(days.get(k) ?? []), it]);
  }
  const drafts = posts.filter((p) => p.status === "draft");

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {days.size === 0 && <Empty title="Nothing on the calendar yet" body="Ask Sillu to plan your week, or create a post and schedule it." />}
        {[...days].map(([day, list]) => {
          const d = new Date(`${day}T12:00:00`);
          return (
            <section key={day} className="grid grid-cols-[64px_1fr] gap-4">
              <div className="pt-1 text-center">
                <p className="text-xs font-medium text-muted">{d.toLocaleDateString("en-IN", { weekday: "short" })}</p>
                <p className="text-3xl font-semibold tracking-tight">{d.getDate()}</p>
                <p className="text-xs text-muted">{d.toLocaleDateString("en-IN", { month: "short" })}</p>
              </div>
              <ul className="space-y-2">
                {list.map((it) => (
                  <li key={it.id} className="card flex items-center gap-4 p-4">
                    <span className="w-16 shrink-0 text-sm font-medium tabular-nums text-muted">{time(it.at)}</span>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${it.kind === "post" ? "bg-accent/25" : "bg-surface-2"}`}>
                      {it.kind === "post" ? <FileText size={16} /> : <Bell size={16} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{it.title}</p>
                      <p className="text-sm text-muted">{it.meta}</p>
                    </div>
                    {it.status && <span className={`badge hidden sm:inline-flex ${LABEL[it.status]?.cls}`}>{LABEL[it.status]?.text}</span>}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <aside>
        <h2 className="mb-3 text-sm font-medium text-muted">Drafts · {drafts.length}</h2>
        {drafts.length === 0 ? (
          <p className="text-sm text-muted">No drafts.</p>
        ) : (
          <ul className="space-y-2">
            {drafts.map((p) => (
              <li key={p.id} className="card p-4">
                <p className="text-xs text-muted">{p.platform}</p>
                <p className="mt-1 line-clamp-3 text-sm">{p.caption}</p>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
