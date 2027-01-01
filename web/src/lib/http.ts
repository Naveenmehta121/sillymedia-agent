import Anthropic from "@anthropic-ai/sdk";
import { GenerationError } from "@/lib/generators";

export function errorResponse(err: unknown) {
  if (err instanceof GenerationError) {
    return Response.json({ error: err.message }, { status: 422 });
  }
  if (err instanceof Anthropic.AuthenticationError) {
    return Response.json({ error: "The Claude API key is missing or invalid. Set ANTHROPIC_API_KEY in web/.env.local." }, { status: 500 });
  }
  if (err instanceof Anthropic.RateLimitError) {
    return Response.json({ error: "Too many requests right now. Wait a minute and try again." }, { status: 429 });
  }
  if (err instanceof Anthropic.APIError) {
    return Response.json({ error: `AI service error (${err.status}). Please try again.` }, { status: 502 });
  }
  if (err instanceof Error && /credential|api key|apiKey|authToken/i.test(err.message)) {
    return Response.json({ error: "No Claude API credentials found. Set ANTHROPIC_API_KEY in web/.env.local." }, { status: 500 });
  }
  console.error(err);
  return Response.json({ error: "Something went wrong." }, { status: 500 });
}
