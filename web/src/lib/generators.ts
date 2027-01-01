import { z } from "zod";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { client, MODEL, FALLBACK, brandContext, MARKETER_PERSONA } from "./claude";
import type { Brand, Brief, Post, Reminder, ExpertRequest } from "./store";

export class GenerationError extends Error {}

// ---------- Social post ----------

export const PostIdeaSchema = z.object({
  hook: z.string().describe("The first line that stops the scroll"),
  caption: z.string().describe("Full caption, ready to paste, including line breaks and a call to action"),
  hashtags: z.array(z.string()).describe("Hashtags without the # sign, a mix of local and niche tags"),
  visual_idea: z.string().describe("What the image, carousel or reel should show, in plain words for a designer"),
  image_prompt: z.string().describe("A detailed prompt for an AI image generator, in English, no text in the image unless essential"),
  best_time_to_post: z.string().describe("Suggested day and time in the brand's local time, with a one-line reason"),
});

export const PostSetSchema = z.object({
  variants: z.array(PostIdeaSchema).describe("Distinct options with different angles"),
});

export type PostSet = z.infer<typeof PostSetSchema>;

export type PostRequest = {
  platform: string;
  goal: string;
  topic: string;
  format: string;
  language?: string;
  variants?: number;
};

export async function generatePosts(brand: Brand | null, req: PostRequest): Promise<PostSet> {
  const n = Math.min(Math.max(req.variants ?? 3, 1), 5);
  const prompt = `Create ${n} different ${req.format} post options for ${req.platform}.

Goal: ${req.goal}
Topic / brief: ${req.topic}
${req.language ? `Write in: ${req.language}` : ""}

Each option should take a genuinely different angle (e.g. offer-led, story-led, humour, social proof, education). Keep captions the right length for ${req.platform}.`;

  return runParse(PostSetSchema, brand, prompt, 16000);
}

// ---------- Google review reply ----------

export const ReviewReplySchema = z.object({
  sentiment: z.enum(["positive", "mixed", "negative"]),
  reply: z.string().describe("The public reply to post under the review"),
  needs_owner_attention: z.boolean().describe("True if the review mentions a real problem the owner should fix or follow up on privately"),
  internal_note: z.string().describe("One or two lines for the owner: what happened and what to do, or empty if nothing"),
});

export type ReviewReply = z.infer<typeof ReviewReplySchema>;

export async function generateReviewReply(
  brand: Brand | null,
  review: { reviewer: string; stars: number; text: string },
): Promise<ReviewReply> {
  const prompt = `Write a reply to this Google review.

Reviewer: ${review.reviewer || "Customer"}
Stars: ${review.stars}/5
Review: """${review.text}"""

Rules for the reply:
- Thank them by first name if given. Keep it under 80 words.
- Mention one specific thing from their review so it doesn't read as a template.
- For 1-3 stars: apologise without arguing, don't admit legal fault, and invite them to continue offline (use [PHONE] or [EMAIL] placeholders if no contact is known).
- For 4-5 stars: warm, brief, invite them back. Don't stuff keywords.
- Reply in the same language the reviewer used.`;

  return runParse(ReviewReplySchema, brand, prompt, 4000);
}

// ---------- Daily brief (the proactive part) ----------

export const BriefSchema = z.object({
  headline: z.string().describe("One upbeat line summarising the day for the owner"),
  today: z.array(z.string()).describe("What is going out or due today, one line each. Empty if nothing."),
  needs_you: z.array(z.string()).describe("Things waiting on the owner: approvals, expert replies, overdue reminders. Empty if nothing."),
  post_ideas: z
    .array(z.object({ title: z.string(), why_now: z.string(), platform: z.string() }))
    .describe("2-3 timely post ideas: upcoming festivals, local events, days of the week, seasons, gaps in the calendar"),
  tip: z.string().describe("One practical marketing tip for this business, specific, under 30 words"),
});

export async function generateBrief(
  brand: Brand | null,
  data: { date: string; weekday: string; posts: Post[]; reminders: Reminder[]; expertRequests: ExpertRequest[] },
): Promise<Omit<Brief, "date" | "createdAt">> {
  const upcoming = data.posts
    .filter((p) => p.status !== "published")
    .map((p) => ({ platform: p.platform, status: p.status, when: p.scheduledFor ?? null, caption: p.caption.slice(0, 120) }));
  const reminders = data.reminders.filter((r) => !r.done).map((r) => ({ text: r.text, due: r.dueAt }));
  const expert = data.expertRequests
    .filter((r) => r.status !== "resolved" || r.updatedAt.startsWith(data.date))
    .map((r) => ({ request: r.request.slice(0, 120), status: r.status, answered: Boolean(r.response) }));

  const prompt = `Write today's morning brief for the owner. Today is ${data.weekday}, ${data.date}.

Their calendar (posts not yet published): ${JSON.stringify(upcoming)}
Open reminders: ${JSON.stringify(reminders)}
Requests with the SillyMedia expert team: ${JSON.stringify(expert)}

Only list items that really are for today or waiting on the owner. For post ideas, think about Indian festivals, national days, local events and seasons in the next 1-2 weeks, and gaps in their calendar. Be brief: the owner reads this on their phone.`;

  return runParse(BriefSchema, brand, prompt, 8000);
}

// ---------- shared ----------

async function runParse<S extends z.ZodType>(
  schema: S,
  brand: Brand | null,
  prompt: string,
  maxTokens: number,
): Promise<z.infer<S>> {
  let response;
  try {
    response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: maxTokens,
      ...FALLBACK,
      output_config: { effort: "medium", format: betaZodOutputFormat(schema) },
      system: `${MARKETER_PERSONA}\n\n## Brand profile\n${brandContext(brand)}`,
      messages: [{ role: "user", content: prompt }],
    });
  } catch (err) {
    // parse() throws a plain SyntaxError on JSON it can't read; let API errors bubble up.
    if (err instanceof SyntaxError) {
      throw new GenerationError("The AI returned an unreadable answer. Please try again.");
    }
    throw err;
  }

  switch (response.stop_reason) {
    case "end_turn":
      if (response.parsed_output) return response.parsed_output;
      throw new GenerationError("The AI returned an empty answer. Please try again.");
    case "refusal":
      throw new GenerationError("The AI declined this request. Try rewording the brief.");
    case "schema_enforcement_failed":
      throw new GenerationError("The AI's answer came back malformed. Please try again.");
    case "max_tokens":
      throw new GenerationError("The answer was too long and got cut off. Ask for fewer variants.");
    default:
      throw new GenerationError(`Unexpected stop: ${response.stop_reason}`);
  }
}
