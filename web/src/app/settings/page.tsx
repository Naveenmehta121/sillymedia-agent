"use client";
import { useEffect, useState } from "react";
import { Check, Handshake, Sparkles } from "lucide-react";
import { api } from "@/components/api";
import Page from "@/components/Page";

type Settings = { plan: "self_serve" | "done_with_you"; autoSchedulePosts: boolean; timezone: string };

const PLANS = [
  {
    id: "self_serve" as const,
    name: "Self-serve",
    price: "₹999",
    icon: Sparkles,
    blurb: "Sillu does the work. You approve.",
    points: ["Posts, replies and plans in your voice", "Morning brief every day", "Experts on request, paid per job"],
  },
  {
    id: "done_with_you" as const,
    name: "Done-with-you",
    price: "₹12,000",
    icon: Handshake,
    blurb: "Sillu plus a SillyMedia expert on your account.",
    points: ["Everything in Self-serve", "An expert checks every post first", "Monthly strategy call and shoot plan"],
  },
];

export default function SettingsPage() {
  const [s, setS] = useState<Settings | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api<{ settings: Settings }>("/api/settings").then((d) => setS(d.settings));
  }, []);

  async function save(patch: Partial<Settings>) {
    const d = await api<{ settings: Settings }>("/api/settings", patch);
    setS(d.settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  }

  return (
    <Page title="Plan & settings" description={saved ? "Saved." : "Choose how much Sillu does on its own, and how much our team helps."}>
      {!s ? (
        <div className="h-64 animate-pulse rounded-[20px] bg-surface-2" />
      ) : (
        <div className="space-y-8">
          <section className="grid gap-4 sm:grid-cols-2">
            {PLANS.map((p) => {
              const on = s.plan === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => save({ plan: p.id })}
                  className={`relative overflow-hidden rounded-[24px] border p-6 text-left transition ${on ? "border-ink bg-surface shadow-[var(--shadow-lg)]" : "border-line bg-surface hover:border-line-strong"}`}
                >
                  {on && <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/50 blur-3xl" />}
                  <div className="relative flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-surface-2"><p.icon size={18} /></span>
                    {on && <span className="badge bg-ink text-bg"><Check size={12} strokeWidth={3} /> Current</span>}
                  </div>
                  <h2 className="relative mt-5 text-lg font-semibold tracking-tight">{p.name}</h2>
                  <p className="relative text-sm text-muted">{p.blurb}</p>
                  <p className="relative mt-4">
                    <span className="text-3xl font-semibold tracking-tight">{p.price}</span>
                    <span className="text-sm text-muted"> / month, from</span>
                  </p>
                  <ul className="relative mt-4 space-y-2 text-sm">
                    {p.points.map((x) => (
                      <li key={x} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-success" />{x}</li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </section>
          <p className="-mt-4 text-xs text-muted">Prices are placeholders. Billing isn&apos;t connected yet.</p>

          <section className="card divide-y divide-line p-0">
            <label className="flex cursor-pointer items-start gap-4 p-5">
              <span className="flex-1">
                <span className="block font-medium">Let Sillu schedule posts without asking</span>
                <span className="text-sm text-muted">Off: posts wait in Approvals for your OK. On Done-with-you, an expert still checks them first.</span>
              </span>
              <input type="checkbox" className="peer sr-only" checked={s.autoSchedulePosts} onChange={(e) => save({ autoSchedulePosts: e.target.checked })} />
              <span className="relative mt-1 h-6 w-11 shrink-0 rounded-full bg-surface-3 transition peer-checked:bg-ink peer-focus-visible:ring-2 peer-focus-visible:ring-ink after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
            </label>
            <div className="flex flex-wrap items-center gap-4 p-5">
              <span className="flex-1">
                <span className="block font-medium">Timezone</span>
                <span className="text-sm text-muted">Used for your morning brief and schedules.</span>
              </span>
              <select aria-label="Timezone" className="field w-auto" value={s.timezone} onChange={(e) => save({ timezone: e.target.value })}>
                {["Asia/Kolkata", "Asia/Dubai", "Asia/Singapore", "Europe/London", "America/New_York"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
          </section>
        </div>
      )}
    </Page>
  );
}
