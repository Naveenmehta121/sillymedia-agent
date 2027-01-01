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

export type PostStatus = "draft" | "scheduled" | "published";

export type Post = {
  id: string;
  platform: string;
  caption: string;
  hashtags: string[];
  visualIdea: string;
  imagePrompt: string;
  scheduledFor?: string; // ISO date-time
  status: PostStatus;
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

type DB = {
  brand: Brand | null;
  posts: Post[];
  reminders: Reminder[];
};

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const EMPTY: DB = { brand: null, posts: [], reminders: [] };

async function read(): Promise<DB> {
  // Tell Next.js this is per-request data, never baked in at build time.
  await io();
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return { ...EMPTY, ...JSON.parse(raw) };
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

export async function getBrand() {
  return (await read()).brand;
}

export function saveBrand(brand: Brand) {
  return update((db) => {
    db.brand = brand;
    return brand;
  });
}

export async function listPosts() {
  return (await read()).posts;
}

export function addPost(p: Omit<Post, "id" | "createdAt">) {
  return update((db) => {
    const post: Post = { ...p, id: randomUUID(), createdAt: new Date().toISOString() };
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

export async function listReminders() {
  return (await read()).reminders;
}

export function addReminder(r: Omit<Reminder, "id" | "createdAt" | "done">) {
  return update((db) => {
    const reminder: Reminder = {
      ...r,
      id: randomUUID(),
      done: false,
      createdAt: new Date().toISOString(),
    };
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
