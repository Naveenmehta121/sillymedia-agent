import type Anthropic from "@anthropic-ai/sdk";
import { runAgent } from "@/lib/agent";
import { errorResponse } from "@/lib/http";

// Agent turns can take a while when several tools run.
export const maxDuration = 300;

type Body = {
  messages: Anthropic.Beta.Messages.BetaMessageParam[];
  timezone?: string;
};

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return Response.json({ error: "No message." }, { status: 400 });
  }
  let tz = "Asia/Kolkata";
  try {
    if (body.timezone) {
      new Intl.DateTimeFormat("en", { timeZone: body.timezone });
      tz = body.timezone;
    }
  } catch {}
  try {
    return Response.json(await runAgent(body.messages, tz));
  } catch (err) {
    return errorResponse(err);
  }
}
