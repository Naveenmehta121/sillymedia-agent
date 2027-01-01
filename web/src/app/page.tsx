import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, CircleCheckBig, Clock3, Users } from "lucide-react";
import { getBrand, listExpertRequests, listPosts, listReminders } from "@/lib/store";
import Hero from "@/components/home/Hero";
import TodayBrief from "@/components/home/TodayBrief";

export default function Home() {
  return (
    <Suspense fallback={<div className="h-[520px] animate-pulse bg-surface-2/50" />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const [brand, posts, reminders, expert] = await Promise.all([getBrand(), listPosts(), listReminders(), listExpertRequests()]);
  const count = (s: string) => posts.filter((p) => p.status === s).length;

  const stats = [
    { href: "/approvals", label: "Waiting for your OK", value: count("pending_approval"), icon: CircleCheckBig, hot: count("pending_approval") > 0 },
    { href: "/calendar", label: "Scheduled posts", value: count("scheduled"), icon: CalendarDays },
    { href: "/expert", label: "With SillyMedia experts", value: count("expert_review") + expert.filter((r) => r.status !== "resolved").length, icon: Users },
    { href: "/calendar", label: "Open reminders", value: reminders.filter((r) => !r.done).length, icon: Clock3 },
  ];

  return (
    <>
      <Hero name={brand?.name} hasBrand={Boolean(brand)} />
      {brand && (
        <div className="mx-auto max-w-6xl space-y-12 px-5 pb-28 pt-10 md:px-10 md:pb-16">
          <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map((s) => (
              <Link key={s.label} href={s.href} className="card card-hover block p-4">
                <div className="flex items-center justify-between">
                  <s.icon size={18} className="text-muted" />
                  {s.hot && <span className="h-2 w-2 rounded-full bg-accent-2" />}
                </div>
                <p className="mt-6 text-3xl font-semibold tracking-tight">{s.value}</p>
                <p className="text-sm text-muted">{s.label}</p>
              </Link>
            ))}
          </section>
          <TodayBrief />
        </div>
      )}
    </>
  );
}
