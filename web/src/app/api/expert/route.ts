import { z } from "zod";
import { addExpertRequest, listExpertRequests } from "@/lib/store";

const Input = z.object({ request: z.string().min(3), context: z.string().optional() });

export async function GET() {
  return Response.json({ requests: await listExpertRequests() });
}

export async function POST(req: Request) {
  const parsed = Input.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: "Tell us what you need help with." }, { status: 400 });
  return Response.json({ request: await addExpertRequest({ ...parsed.data, from: "owner" }) });
}
