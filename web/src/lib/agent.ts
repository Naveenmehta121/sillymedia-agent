// "Sillu", the SillyMedia agent: a chat assistant that can act on the workspace through tools.
// The loop runs in this app (Messages API tool runner), so every tool is just a
// function over our own data. Real integrations (Instagram publishing, Google
// reviews, WhatsApp) get added here as more tools once their APIs are connected.
import type Anthropic from "@anthropic-ai/sdk";
import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { client, MODEL, FALLBACK, brandContext, MARKETER_PERSONA } from "./claude";
import {
  getBrand,
  getSettings,
  listPosts,
  addPost,
  updatePost,
  listReminders,
  addReminder,
  completeReminder,
  addExpertRequest,
  listExpertRequests,
  routeForScheduling,
} from "./store";
import { generatePosts, generateReviewReply } from "./generators";

type Msg = Anthropic.Beta.Messages.BetaMessageParam;

const tools = [
  betaZodTool({
    name: "get_calendar",
    description:
      "List all saved posts (with their status: draft, expert_review, pending_approval, scheduled, published), reminders and requests with the human expert team. Use before planning so you don't duplicate content.",
    inputSchema: z.object({}),
    run: async () =>
      JSON.stringify({
        posts: await listPosts(),
        reminders: await listReminders(),
        expert_requests: await listExpertRequests(),
      }),
  }),
  betaZodTool({
    name: "draft_posts",
    description:
      "Generate ready-to-post social media options (caption, hashtags, visual idea, image prompt, best time). Returns options; nothing is saved until save_post is called.",
    inputSchema: z.object({
      platform: z.string().describe("e.g. Instagram, Facebook, LinkedIn, Google Business Profile, WhatsApp Status"),
      format: z.string().describe("e.g. single image, carousel, reel script, story"),
      goal: z.string().describe("e.g. footfall, festive offer, brand awareness, hiring"),
      topic: z.string().describe("What the post is about, with any specifics the owner gave"),
      language: z.string().optional(),
      variants: z.number().int().min(1).max(5).optional(),
    }),
    run: async (input) => JSON.stringify(await generatePosts(await getBrand(), input)),
  }),
  betaZodTool({
    name: "save_post",
    description:
      "Save a post to the content calendar. Leave scheduled_for out to keep it as a draft. With scheduled_for (ISO 8601 with timezone offset), the post goes wherever the owner's settings send it: straight to the schedule, to the owner's approvals, or to a SillyMedia expert for review first. The result's status says which.",
    inputSchema: z.object({
      platform: z.string(),
      caption: z.string(),
      hashtags: z.array(z.string()),
      visual_idea: z.string(),
      image_prompt: z.string(),
      scheduled_for: z.string().optional(),
    }),
    run: async (i) => {
      const settings = await getSettings();
      return JSON.stringify(
        await addPost({
          platform: i.platform,
          caption: i.caption,
          hashtags: i.hashtags,
          visualIdea: i.visual_idea,
          imagePrompt: i.image_prompt,
          scheduledFor: i.scheduled_for,
          status: i.scheduled_for ? routeForScheduling(settings, "agent") : "draft",
        }),
      );
    },
  }),
  betaZodTool({
    name: "reschedule_post",
    description: "Change when a saved post goes out, or move it back to draft by leaving scheduled_for empty.",
    inputSchema: z.object({ id: z.string(), scheduled_for: z.string().optional() }),
    run: async ({ id, scheduled_for }) => {
      const settings = await getSettings();
      const post = await updatePost(id, {
        scheduledFor: scheduled_for,
        status: scheduled_for ? routeForScheduling(settings, "agent") : "draft",
      });
      if (!post) throw new Error(`No post with id ${id}`);
      return JSON.stringify(post);
    },
  }),
  betaZodTool({
    name: "reply_to_review",
    description: "Draft a public reply to a Google review, plus a private note for the owner if action is needed.",
    inputSchema: z.object({
      reviewer: z.string(),
      stars: z.number().int().min(1).max(5),
      text: z.string(),
    }),
    run: async (r) => JSON.stringify(await generateReviewReply(await getBrand(), r)),
  }),
  betaZodTool({
    name: "set_reminder",
    description:
      "Create a reminder for the business owner (e.g. shoot a reel, restock before a sale, follow up a lead). due_at is ISO 8601 with timezone offset.",
    inputSchema: z.object({
      text: z.string(),
      due_at: z.string(),
      channel: z.enum(["app", "whatsapp", "email"]).describe("Where to send it. WhatsApp and email delivery are coming soon; they are stored for now."),
    }),
    run: async (r) => JSON.stringify(await addReminder({ text: r.text, dueAt: r.due_at, channel: r.channel })),
  }),
  betaZodTool({
    name: "complete_reminder",
    description: "Mark a reminder as done.",
    inputSchema: z.object({ id: z.string() }),
    run: async ({ id }) => {
      const r = await completeReminder(id);
      if (!r) throw new Error(`No reminder with id ${id}`);
      return JSON.stringify(r);
    },
  }),
  betaZodTool({
    name: "ask_expert",
    description:
      "Hand a task to a human marketing expert at SillyMedia. Use when the owner asks for a person, or the job needs human skills: a photo/video shoot, ad budgets and campaign strategy, a sensitive complaint or PR issue, design work, or anything you can't do well. The expert replies in the app, usually within one working day.",
    inputSchema: z.object({
      request: z.string().describe("What the owner needs, written so the expert can act without asking again"),
      context: z.string().optional().describe("Useful background: deadlines, budget, links, what's been tried"),
    }),
    run: async (r) => JSON.stringify(await addExpertRequest({ ...r, from: "agent" })),
  }),
];

export async function runAgent(history: Msg[], timezone: string) {
  const [brand, settings] = await Promise.all([getBrand(), getSettings()]);
  const now = new Date().toLocaleString("en-IN", { timeZone: timezone, dateStyle: "full", timeStyle: "short" });

  const system = `${MARKETER_PERSONA}

You are "Sillu", the cheerful AI marketing agent inside the SillyMedia app, chatting with the business owner. You can plan content, draft posts, save and schedule them, draft review replies, set reminders, and hand work to SillyMedia's human experts.
- Act when the ask is clear; ask one short question when it isn't.
- Before saving or scheduling anything, show the owner what you'll save unless they already told you to go ahead.
- After saving, tell the owner where it went: scheduled, waiting for their approval (Approvals tab), or with a SillyMedia expert for review.
- You're part of a hybrid team: when a human would do the job better, or the owner asks for a person, use ask_expert and say a SillyMedia expert will reply in the app.
- Publishing to Instagram/Facebook, fetching Google reviews, image and video generation, and WhatsApp/email sending are not connected yet. Say so plainly if asked, and offer what you can do now (drafts, image prompts, scripts, schedules).
- Keep replies short, warm and skimmable, with the odd emoji. Use the owner's language.

## Brand profile
${brandContext(brand)}

## Plan
${
    settings.plan === "done_with_you"
      ? "Done-with-you: a SillyMedia expert reviews every scheduled post before it goes out, and experts are available for bigger jobs."
      : `Self-serve. ${settings.autoSchedulePosts ? "The owner lets you schedule posts without asking." : "Posts you schedule wait for the owner's approval."} Experts are available on request.`
  }`;

  const runner = client.beta.messages.toolRunner({
    model: MODEL,
    max_tokens: 16000,
    max_iterations: 12,
    thread: false,
    ...FALLBACK,
    output_config: { effort: "medium" },
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    tools,
    messages: [
      ...history,
      // Volatile context goes last so the system prompt stays cacheable.
      { role: "system", content: `Current date and time for the owner: ${now} (${timezone}).` },
    ],
  });

  // Note which tools ran, so the UI can react (🎉 when something got scheduled, etc.).
  const actions: string[] = [];
  for await (const message of runner) {
    for (const block of message.content) {
      if (block.type === "tool_use") actions.push(block.name);
    }
  }
  const final = await runner.runUntilDone();

  // Keep the history append-only (system notes included): the API rejects
  // edited histories that carry earlier thinking blocks.
  const messages = [...runner.params.messages];
  const last = messages[messages.length - 1];
  if (!last || last.role !== "assistant") {
    messages.push({ role: "assistant", content: final.content });
  }

  const text = final.content
    .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n\n");

  return {
    reply:
      final.stop_reason === "refusal"
        ? "Sorry, I can't help with that one. Try asking another way."
        : text || "Done.",
    actions,
    messages,
  };
}
