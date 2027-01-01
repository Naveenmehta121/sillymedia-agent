"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Badge counts for the nav, refreshed on every navigation.
export function useCounts() {
  const path = usePathname();
  const [counts, setCounts] = useState({ approvals: 0, expert: 0 });
  useEffect(() => {
    let alive = true;
    Promise.all([
      fetch("/api/posts").then((r) => r.json()),
      fetch("/api/expert").then((r) => r.json()),
    ])
      .then(([p, e]) => {
        if (!alive) return;
        setCounts({
          approvals: (p.posts ?? []).filter((x: { status: string }) => x.status === "pending_approval").length,
          expert: (e.requests ?? []).filter((x: { status: string }) => x.status !== "resolved").length,
        });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [path]);
  return counts;
}
