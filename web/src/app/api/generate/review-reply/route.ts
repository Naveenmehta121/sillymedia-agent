import { z } from "zod";
import { getBrand } from "@/lib/store";
import { generateReviewReply } from "@/lib/generators";
import { errorResponse } from "@/lib/http";

const Input = z.object({
  reviewer: z.string().default(""),
  stars: z.number().int().min(1).max(5),
  text: z.string().min(1),
});

export async function POST(req: Request) {
  const parsed = Input.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: "Paste the review and pick a star rating." }, { status: 400 });
  try {
    return Response.json(await generateReviewReply(await getBrand(), parsed.data));
  } catch (err) {
    return errorResponse(err);
  }
}
