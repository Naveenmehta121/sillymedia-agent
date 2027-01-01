"use client";
// The real-time 3D Sillu. The model is built in Blender (avatar/build_sillu.py);
// every face part is its own node, and all motion happens here per frame.
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PerformanceMonitor, Sparkles, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { Mood } from "./mood";

const URL = "/sillu.glb";
useGLTF.preload(URL, false, true);

// Pointer position over the whole window, so Sillu watches you anywhere on the page.
const pointer = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true },
  );
}

const damp = THREE.MathUtils.damp;
const BULB = { thinking: new THREE.Color("#5cc8ff"), love: new THREE.Color("#ff5c8a"), idle: new THREE.Color("#ff8a1f") };

type Parts = Record<string, THREE.Object3D | undefined>;
// Compressed meshes keep their real size in the node's scale (and pose in its
// rotation), so every animation is applied relative to these rest values.
type Rest = Record<string, { scale: THREE.Vector3; rot: THREE.Euler }>;

function Model({ mood, greet }: { mood: Mood; greet: boolean }) {
  const { scene } = useGLTF(URL, false, true);
  // Own copy with own materials, so two Sillus on screen never share state.
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.material = (mesh.material as THREE.Material).clone();
        mesh.castShadow = true;
      }
    });
    // Compression re-centres each mesh, which moved the arms' shoulder pivots to
    // their middles. Put each arm back on a shoulder joint so it swings, not spins.
    for (const [name, x] of [["ArmL", -0.9], ["ArmR", 0.9]] as const) {
      const arm = clone.getObjectByName(name);
      if (!arm?.parent) continue;
      const joint = new THREE.Group();
      joint.name = `${name}Joint`;
      joint.position.set(x, 1.01, 0.02);
      arm.parent.add(joint);
      arm.position.sub(joint.position);
      joint.add(arm);
    }
    return clone;
  }, [scene]);

  // Named parts of this copy, looked up once on the first frame.
  const partsRef = useRef<{ parts: Parts; rest: Rest } | null>(null);

  const root = useRef<THREE.Group>(null);
  const state = useRef({
    nextBlink: 1.5,
    blink: 0,
    greetUntil: greet ? 2.4 : 0,
    moodStart: 0,
    lastMood: mood,
  });

  useEffect(() => {
    state.current.lastMood = mood;
    state.current.moodStart = -1; // reset on next frame
  }, [mood]);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const s = state.current;
    if (s.moodStart < 0) s.moodStart = t;
    const since = t - s.moodStart;
    const g = root.current;
    if (!g) return;
    if (!partsRef.current) {
      const parts: Parts = {};
      const rest: Rest = {};
      model.traverse((o) => {
        parts[o.name] = o;
        rest[o.name] = { scale: o.scale.clone(), rot: o.rotation.clone() };
      });
      partsRef.current = { parts, rest };
    }
    const { parts, rest } = partsRef.current;

    const happyFace = mood === "happy" || mood === "celebrate" || mood === "love";
    const surprised = mood === "oops";

    // -- body: bob, jump, shake, follow the cursor
    const bobSpeed = mood === "sleepy" ? 0.9 : happyFace ? 3.2 : 1.8;
    const bob = Math.sin(t * bobSpeed) * (mood === "sleepy" ? 0.02 : 0.045);
    const jump = mood === "celebrate" ? Math.abs(Math.sin(t * 6)) * 0.35 : 0;
    g.position.y = damp(g.position.y, bob + jump, 12, dt);
    const squash = 1 + Math.sin(t * bobSpeed * 2) * 0.012 - (mood === "celebrate" ? Math.max(0, 0.05 - jump * 0.2) : 0);
    g.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));

    const shake = surprised && since < 0.7 ? Math.sin(t * 40) * 0.05 * (1 - since / 0.7) : 0;
    g.position.x = shake;
    const lookX = mood === "thinking" ? 0.35 : pointer.x * 0.45;
    const lookY = mood === "thinking" ? -0.25 : mood === "sleepy" ? 0.15 : -pointer.y * 0.2;
    g.rotation.y = damp(g.rotation.y, lookX + (mood === "celebrate" ? Math.sin(t * 3) * 0.3 : 0), 5, dt);
    g.rotation.x = damp(g.rotation.x, lookY, 5, dt);
    g.rotation.z = damp(g.rotation.z, mood === "thinking" ? Math.sin(t * 1.5) * 0.08 + 0.06 : mood === "love" ? Math.sin(t * 2) * 0.06 : 0, 4, dt);

    // -- eyes: blink every few seconds, swap to ^ ^ when happy
    if (t > s.nextBlink) {
      s.blink = 1;
      s.nextBlink = t + 2.2 + Math.random() * 3.2;
    }
    s.blink = Math.max(0, s.blink - dt * 7);
    const blinkScale = 1 - Math.sin(s.blink * Math.PI) * 0.92;
    const eyeOpen = mood === "sleepy" ? 0.12 : surprised ? 1.25 : 1;
    for (const side of ["L", "R"]) {
      const eye = parts[`Eye${side}`];
      const happy = parts[`EyeHappy${side}`];
      if (eye) {
        const r = rest[eye.name].scale;
        eye.visible = !happyFace;
        eye.scale.y = damp(eye.scale.y, r.y * eyeOpen * blinkScale, 20, dt);
        eye.scale.x = damp(eye.scale.x, r.x * (surprised ? 1.15 : 1), 10, dt);
      }
      if (happy) happy.visible = happyFace;
      const cheek = parts[`Cheek${side}`] as THREE.Mesh | undefined;
      if (cheek) {
        const m = cheek.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = damp(m.emissiveIntensity, mood === "love" ? 3.2 + Math.sin(t * 6) : happyFace ? 2 : 1.2, 6, dt);
      }
    }
    if (parts.Mouth) parts.Mouth.visible = !surprised && mood !== "sleepy";
    if (parts.MouthO) {
      parts.MouthO.visible = surprised || mood === "sleepy";
      const k = mood === "sleepy" ? 0.55 + Math.sin(t * 1.2) * 0.1 : 1;
      parts.MouthO.scale.copy(rest.MouthO.scale).multiplyScalar(k);
    }

    // -- arms: greeting wave on mount, waving when happy, flapping when celebrating
    // Arms pivot at the shoulder; +z raises the right arm outward, -z the left.
    const greeting = t < s.greetUntil;
    const idleSwing = Math.sin(t * 1.8) * 0.06;
    let right = idleSwing;
    let left = -idleSwing;
    if (mood === "celebrate") {
      right = 1.7 + Math.sin(t * 12) * 0.5;
      left = -(1.7 + Math.sin(t * 12 + 0.6) * 0.5);
    } else if (greeting || mood === "happy") {
      right = 2.1 + Math.sin(t * 9) * 0.35;
    } else if (mood === "love") {
      right = 0.5 + Math.sin(t * 4) * 0.15;
      left = -(0.5 + Math.sin(t * 4) * 0.15);
    } else if (mood === "oops") {
      right = 0.9;
      left = -0.9;
    }
    if (parts.ArmRJoint) parts.ArmRJoint.rotation.z = damp(parts.ArmRJoint.rotation.z, right, 10, dt);
    if (parts.ArmLJoint) parts.ArmLJoint.rotation.z = damp(parts.ArmLJoint.rotation.z, left, 10, dt);

    // -- antenna: wiggle, and the bulb pulses (fast and blue while thinking)
    if (parts.Antenna) parts.Antenna.rotation.z = rest.Antenna.rot.z + Math.sin(t * (mood === "thinking" ? 7 : 2.6)) * (happyFace ? 0.25 : 0.12);
    const bulb = parts.AntennaBall as THREE.Mesh | undefined;
    if (bulb) {
      const m = bulb.material as THREE.MeshStandardMaterial;
      const target = mood === "thinking" ? BULB.thinking : mood === "love" ? BULB.love : BULB.idle;
      m.emissive.lerp(target, 1 - Math.exp(-6 * dt));
      m.color.copy(m.emissive);
      m.emissiveIntensity = mood === "sleepy" ? 0.6 : mood === "thinking" ? 2.5 + Math.sin(t * 10) * 1.5 : 2.2 + Math.sin(t * 2) * 0.6;
    }
  });

  return (
    <group ref={root}>
      <primitive object={model} position={[0, -1.15, 0]} />
      {mood === "celebrate" && <Sparkles count={40} scale={[3.2, 2.6, 2]} position={[0, 0.2, 0]} size={5} speed={1.2} color="#ffcd1f" />}
      {mood === "love" && <Sparkles count={24} scale={[2.6, 2.2, 1.5]} position={[0, 0.4, 0]} size={6} speed={0.6} color="#ff6b9a" />}
    </group>
  );
}

function Studio() {
  // Lights and reflections built in the browser: no HDR file to download.
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[-3, 5, 4]} intensity={1.6} color="#fff4e0" />
      <directionalLight position={[3, 2, -3]} intensity={1.1} color="#ffd6ee" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[-3, 3, 3]} scale={[4, 3, 1]} color="#fff6e5" />
        <Lightformer form="rect" intensity={1.5} position={[4, 1, 2]} scale={[3, 4, 1]} color="#e8f1ff" />
        <Lightformer form="circle" intensity={2} position={[0, 5, -3]} scale={3} color="#ffe0f0" />
        <Lightformer form="rect" intensity={0.6} position={[0, -3, 2]} scale={[8, 2, 1]} color="#ffffff" />
      </Environment>
    </>
  );
}

export default function Sillu3DScene({
  mood = "idle",
  greet = false,
  shadow = true,
  zoom = 1,
}: {
  mood?: Mood;
  greet?: boolean;
  shadow?: boolean;
  zoom?: number;
}) {
  const [dpr, setDpr] = useState(1.5);
  const [visible, setVisible] = useState(true);
  const wrap = useRef<HTMLDivElement>(null);

  // Stop rendering entirely when Sillu is scrolled out of view.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full">
      <Canvas
        dpr={dpr}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0.35, 6.2 / zoom], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.05 }}
        style={{ background: "transparent" }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))} />
        <Studio />
        <Suspense fallback={null}>
          <Model mood={mood} greet={greet} />
        </Suspense>
        {shadow && <ContactShadows position={[0, -1.16, 0]} opacity={0.35} scale={5} blur={2.6} far={2} resolution={256} />}
      </Canvas>
    </div>
  );
}
