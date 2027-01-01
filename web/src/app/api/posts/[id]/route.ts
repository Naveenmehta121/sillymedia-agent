import { z } from "zod";
import { getSettings, listPosts, updatePost } from "@/lib/store";

// approve      owner OKs a post waiting for them → scheduled
// reject       owner or expert sends it back → draft
// expert_pass  SillyMedia expert OKs it → owner's approvals (or scheduled if auto)
// edit         change caption / time without changing status
const Input = z.object({
  action: z.enum(["approve", "reject", "expert_pass", "edit"]),
  caption: z.string().optional(),
  scheduledFor: z.string().optional(),
  expertNote: z.string().optional(),
});

export async function PATCH(req: Request, ctx: RouteContext<"/api/posts/[id]">) {
  const { id } = await ctx.params;
  const parsed = Input.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: "Invalid action." }, { status: 400 });
  const { action, caption, scheduledFor, expertNote } = parsed.data;

  const post = (await listPosts()).find((p) => p.id === id);
  if (!post) return Response.json({ error: "Post not found." }, { status: 404 });

  const patch: Parameters<typeof updatePost>[1] = {};
  if (caption !== undefined) patch.caption = caption;
  if (scheduledFor !== undefined) patch.scheduledFor = scheduledFor;
  if (expertNote !== undefined) patch.expertNote = expertNote;

  if (action === "approve") {
    if (post.status !== "pending_approval") return Response.json({ error: "This post isn't waiting for approval." }, { status: 409 });
    patch.status = "scheduled";
  } else if (action === "expert_pass") {
    if (post.status !== "expert_review") return Response.json({ error: "This post isn't with an expert." }, { status: 409 });
    patch.status = (await getSettings()).autoSchedulePosts ? "scheduled" : "pending_approval";
  } else if (action === "reject") {
    patch.status = "draft";
  }

  return Response.json({ post: await updatePost(id, patch) });
}
