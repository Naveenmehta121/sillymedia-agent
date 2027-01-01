import { z } from "zod";
import { addPost, listPosts } from "@/lib/store";

const PostInput = z.object({
  platform: z.string().min(1),
  caption: z.string().min(1),
  hashtags: z.array(z.string()).default([]),
  visualIdea: z.string().default(""),
  imagePrompt: z.string().default(""),
  scheduledFor: z.string().optional(),
});

export async function GET() {
  return Response.json({ posts: await listPosts() });
}

export async function POST(req: Request) {
  const parsed = PostInput.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: "Invalid post." }, { status: 400 });
  const p = parsed.data;
  const post = await addPost({ ...p, status: p.scheduledFor ? "scheduled" : "draft" });
  return Response.json({ post });
}
