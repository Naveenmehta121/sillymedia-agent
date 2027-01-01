"use client";
// Loads the WebGL scene only in the browser, and only when it can run well.
// Until then (or instead, for reduced motion / no WebGL) it shows the Blender render.
import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import type { Mood } from "./mood";

const Scene = dynamic(() => import("./Sillu3DScene"), { ssr: false, loading: () => <Poster /> });

function Poster({ className = "" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/sillu.webp" alt="Sillu" className={`h-full w-full object-contain ${className}`} draggable={false} />;
}

function canRun3D() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

let cached: boolean | null = null;
const subscribe = () => () => {};
const getSnapshot = () => (cached ??= canRun3D());
const getServerSnapshot = () => false;

export default function Sillu3D({
  mood = "idle",
  greet = false,
  shadow = true,
  zoom = 1,
  className = "",
}: {
  mood?: Mood;
  greet?: boolean;
  shadow?: boolean;
  zoom?: number;
  className?: string;
}) {
  const ok = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return (
    <div className={`relative ${className}`} role="img" aria-label={`Sillu, feeling ${mood}`}>
      {ok ? <Scene mood={mood} greet={greet} shadow={shadow} zoom={zoom} /> : <Poster />}
    </div>
  );
}
