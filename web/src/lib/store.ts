// Simple JSON-file store for the MVP. One file, one workspace.
// Swap this for Postgres (e.g. Supabase) before running more than one client:
// every function here maps one-to-one onto a table.
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { io } from "next/cache";

export type Brand = {
  name: string;
  industry: string;
  city: string;
  audience: string;
  tone: string;
  offerings: string;
  languages: string; // e.g. "English, Hindi, Hinglish"
  website?: string;
  instagram?: string;
  notes?: string;
};

// draft → (expert_review) → pending_approval → scheduled → published
export type PostStatus = "draft" | "expert_review" | "pending_approval" | "scheduled" | "published";

export type Post = {
  id: string;
  platform: string;
  caption: string;
  hashtags: string[];
  visualIdea: string;
  imagePrompt: string;
  scheduledFor?: string; // ISO date-time
  status: PostStatus;
  expertNote?: string;
  createdAt: string;
};

export type Reminder = {
  id: string;
  text: string;
  dueAt: string; // ISO date-time
  channel: "app" | "whatsapp" | "email";
  done: boolean;
  createdAt: string;
};

// The hybrid part: work handed to a human at SillyMedia.
export type ExpertRequest = {
  id: string;
  request: string;
  context?: string;
  from: "owner" | "agent";
  status: "open" | "in_progress" | "resolved";
  response?: string;
  createdAt: string;
  updatedAt: string;
};

export type Plan = "self_serve" | "done_with_you";

export type Settings = {
  plan: Plan;
  // What the agent may do without asking the owner first.
  autoSchedulePosts: boolean;
  timezone: string;
};

export type Brief = {
  date: string; // YYYY-MM-DD in the owner's timezone
  createdAt: string;
  headline: string;
  today: string[];
  needs_you: string[];
  post_ideas: { title: string; why_now: string; platform: string }[];
  tip: string;
};

type DB = {
  brand: Brand | null;
  settings: Settings;
  posts: Post[];
  reminders: Reminder[];
  expertRequests: ExpertRequest[];
  briefs: Brief[];
};

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

export const DEFAULT_SETTINGS: Settings = {
  plan: "self_serve",
  autoSchedulePosts: false,
  timezone: "Asia/Kolkata",
};

const EMPTY: DB = {
  brand: null,
  settings: DEFAULT_SETTINGS,
  posts: [],
  reminders: [],
  expertRequests: [],
  briefs: [],
};

async function read(): Promise<DB> {
  // Tell Next.js this is per-request data, never baked in at build time.
  await io();
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const db = JSON.parse(raw);
    return { ...structuredClone(EMPTY), ...db, settings: { ...DEFAULT_SETTINGS, ...db.settings } };
  } catch {
    return structuredClone(EMPTY);
  }
}

// Serialise writes so two requests can't clobber each other.
let queue: Promise<unknown> = Promise.resolve();
function update<T>(fn: (db: DB) => T): Promise<T> {
  const next = queue.then(async () => {
    const db = await read();
    const result = fn(db);
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2));
    return result;
  });
  queue = next.catch(() => undefined);
  return next;
}

const now = () => new Date().toISOString();

// ---------- brand & settings ----------

export async function getBrand() {
  return (await read()).brand;
}

export function saveBrand(brand: Brand) {
  return update((db) => {
    db.brand = brand;
    return brand;
  });
}

export async function getSettings() {
  return (await read()).settings;
}

export function saveSettings(patch: Partial<Settings>) {
  return update((db) => {
    db.settings = { ...db.settings, ...patch };
    return db.settings;
  });
}

// ---------- posts ----------

export async function listPosts() {
  return (await read()).posts;
}

/**
 * Where a post the owner or agent wants scheduled should go next:
 * Done-with-you → a SillyMedia expert checks it first.
 * Self-serve → the owner approves, unless they let the agent schedule on its own.
 */
export function routeForScheduling(settings: Settings, requestedBy: "owner" | "agent"): PostStatus {
  if (settings.plan === "done_with_you") return "expert_review";
  if (requestedBy === "owner" || settings.autoSchedulePosts) return "scheduled";
  return "pending_approval";
}

export function addPost(p: Omit<Post, "id" | "createdAt">) {
  return update((db) => {
    const post: Post = { ...p, id: randomUUID(), createdAt: now() };
    db.posts.push(post);
    return post;
  });
}

export function updatePost(id: string, patch: Partial<Omit<Post, "id">>) {
  return update((db) => {
    const post = db.posts.find((p) => p.id === id);
    if (!post) return null;
    Object.assign(post, patch);
    return post;
  });
}

// ---------- reminders ----------

export async function listReminders() {
  return (await read()).reminders;
}

export function addReminder(r: Omit<Reminder, "id" | "createdAt" | "done">) {
  return update((db) => {
    const reminder: Reminder = { ...r, id: randomUUID(), done: false, createdAt: now() };
    db.reminders.push(reminder);
    return reminder;
  });
}

export function completeReminder(id: string) {
  return update((db) => {
    const r = db.reminders.find((x) => x.id === id);
    if (r) r.done = true;
    return r ?? null;
  });
}

// ---------- human experts ----------

export async function listExpertRequests() {
  return (await read()).expertRequests;
}

export function addExpertRequest(r: { request: string; context?: string; from: "owner" | "agent" }) {
  return update((db) => {
    const req: ExpertRequest = { ...r, id: randomUUID(), status: "open", createdAt: now(), updatedAt: now() };
    db.expertRequests.push(req);
    return req;
  });
}

export function updateExpertRequest(id: string, patch: Partial<Pick<ExpertRequest, "status" | "response">>) {
  return update((db) => {
    const r = db.expertRequests.find((x) => x.id === id);
    if (!r) return null;
    Object.assign(r, patch, { updatedAt: now() });
    return r;
  });
}

// ---------- daily briefs ----------

export async function getBrief(date: string) {
  return (await read()).briefs.find((b) => b.date === date) ?? null;
}

export function saveBrief(brief: Brief) {
  return update((db) => {
    db.briefs = [...db.briefs.filter((b) => b.date !== brief.date), brief].slice(-30);
    return brief;
  });
}

export async function snapshot() {
  return read();
}

export function todayIn(timezone: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(new Date());
}
