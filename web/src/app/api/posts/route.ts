import { z } from "zod";
import { addPost, getSettings, listPosts, routeForScheduling } from "@/lib/store";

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
  const status = p.scheduledFor ? routeForScheduling(await getSettings(), "owner") : "draft";
  const post = await addPost({ ...p, status });
  return Response.json({ post });
}
