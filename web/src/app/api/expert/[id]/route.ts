import { z } from "zod";
import { updateExpertRequest } from "@/lib/store";

const Input = z.object({
  status: z.enum(["open", "in_progress", "resolved"]).optional(),
  response: z.string().optional(),
});

export async function PATCH(req: Request, ctx: RouteContext<"/api/expert/[id]">) {
  const { id } = await ctx.params;
  const parsed = Input.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: "Invalid update." }, { status: 400 });
  const r = await updateExpertRequest(id, parsed.data);
  if (!r) return Response.json({ error: "Request not found." }, { status: 404 });
  return Response.json({ request: r });
}
