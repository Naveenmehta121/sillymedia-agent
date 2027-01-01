import { z } from "zod";
import { getBrand } from "@/lib/store";
import { generatePosts } from "@/lib/generators";
import { errorResponse } from "@/lib/http";

const Input = z.object({
  platform: z.string().min(1),
  format: z.string().min(1),
  goal: z.string().min(1),
  topic: z.string().min(1),
  language: z.string().optional(),
  variants: z.number().int().min(1).max(5).optional(),
});

export async function POST(req: Request) {
  const parsed = Input.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: "Fill in platform, format, goal and topic." }, { status: 400 });
  try {
    return Response.json(await generatePosts(await getBrand(), parsed.data));
  } catch (err) {
    return errorResponse(err);
  }
}
