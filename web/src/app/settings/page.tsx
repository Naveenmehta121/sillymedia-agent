"use client";
import { useEffect, useState } from "react";
import { api } from "@/components/api";
import Sillu from "@/components/Sillu";

type Settings = { plan: "self_serve" | "done_with_you"; autoSchedulePosts: boolean; timezone: string };

const PLANS = [
  {
    id: "self_serve" as const,
    name: "Self-serve",
    price: "from ₹999/mo",
    emoji: "🤖",
    points: ["Sillu writes, plans and schedules", "You approve what goes out", "Ask an expert any time (pay per request)"],
  },
  {
    id: "done_with_you" as const,
    name: "Done-with-you",
    price: "from ₹12,000/mo",
    emoji: "🤖🤝🧑‍💼",
    points: ["Everything in Self-serve", "A SillyMedia expert checks every post first", "Monthly strategy call + shoot planning"],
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
    setTimeout(() => setSaved(false), 1800);
  }

  if (!s) return <p className="text-sm text-black/50">Loading…</p>;

  return (
    <div className="max-w-3xl space-y-6">
      <header className="flex items-center gap-3">
        <Sillu mood={saved ? "happy" : "idle"} size={64} />
        <div>
          <h1 className="text-2xl font-black">Plan & settings</h1>
          <p className="text-sm text-black/60">{saved ? "Saved ✨" : "Choose how much Sillu does on its own, and how much our team helps."}</p>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2">
        {PLANS.map((p) => (
          <button
            key={p.id}
            onClick={() => save({ plan: p.id })}
            className={`card text-left transition ${s.plan === p.id ? "border-2 border-brand-ink ring-4 ring-brand/60" : "hover:border-black/30"}`}
          >
            <div className="text-2xl">{p.emoji}</div>
            <div className="mt-1 flex items-baseline justify-between">
              <h2 className="font-black">{p.name}</h2>
              <span className="text-xs text-black/50">{p.price}</span>
            </div>
            <ul className="mt-2 space-y-1 text-sm text-black/70">
              {p.points.map((x) => (
                <li key={x}>✓ {x}</li>
              ))}
            </ul>
          </button>
        ))}
      </section>
      <p className="text-xs text-black/40">Prices are placeholders from the plan; billing isn&apos;t connected yet.</p>

      <section className="card space-y-4">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 accent-black"
            checked={s.autoSchedulePosts}
            onChange={(e) => save({ autoSchedulePosts: e.target.checked })}
          />
          <span>
            <span className="block font-semibold">Let Sillu schedule posts without asking me</span>
            <span className="text-sm text-black/60">
              Off: posts wait in Approvals for your OK. On a Done-with-you plan, an expert still checks them first.
            </span>
          </span>
        </label>
        <div>
          <label className="label">Timezone</label>
          <select className="field w-auto" value={s.timezone} onChange={(e) => save({ timezone: e.target.value })}>
            {["Asia/Kolkata", "Asia/Dubai", "Asia/Singapore", "Europe/London", "America/New_York"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </section>
    </div>
  );
}
