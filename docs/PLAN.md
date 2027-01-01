# SillyMedia Agent: strategy and roadmap

## 1. How SillyMedia stays relevant

AI doesn't remove the need for marketing. It removes the need to pay people to type captions. MSMEs still don't have the time, taste or consistency to run their own marketing, even with ChatGPT open in a tab. That gap is SillyMedia's opening.

**Don't compete with Canva, Buffer or ChatGPT on features.** Compete on *outcome* and *trust*:

| They offer | SillyMedia offers |
|---|---|
| A blank tool you must learn | An agent that already knows your business and does the work |
| English-first, global | Hindi/Hinglish, Indian festivals, local cities, INR pricing |
| Email support | A real SillyMedia expert on WhatsApp when the AI isn't enough |
| Self-serve only | Self-serve + done-for-you, in one product |

**Positioning line:** *"Your AI marketing team, with humans on call."*

### Muse and Duet: what to copy, where to win

Two big "AI agent for your work" products set what customers will expect:

- **Meta's Muse for Small Business** connects to a business's Instagram, Facebook and Meta ad accounts (plus Shopify, Canva, Klaviyo). It analyses performance and reviews and helps plan growth. It's free for most uses, with $20 and $100 a month tiers, and owners set what it may do without asking. ([Meta](https://about.fb.com/news/2026/09/introducing-muse-small-business/), [TechCrunch](https://techcrunch.com/2026/09/29/meta-is-expanding-its-ai-agent-muse-to-small-businesses/))
- **Claude Duet** (Anthropic) is a proactive agent: it works on tasks you hand it, checks connected apps several times a day, sends a morning brief, and asks before sensitive actions. Tools like SocialPilot already sell connectors so Duet can draft and schedule posts. ([Digital Trends](https://www.digitaltrends.com/computing/anthropic-unveils-claude-duet-ai-agent/), [SocialPilot](https://www.socialpilot.co/fr/mcp/claude-duet))

**Copy the pattern** (now in the app): a named agent with a personality (**Sillu**), a morning brief, an approvals inbox, "what may the agent do alone" settings, and chat as the main way to get work done.

**Don't compete on the Meta-only basics.** Muse is free and lives inside Meta, so "write an Instagram caption" alone won't sell. Win on what they don't do:

1. **Humans in the loop:** a real SillyMedia expert reviews posts and takes on shoots, ads and crises. Neither Muse nor Duet has a marketing team behind it.
2. **Everything outside Meta:** Google reviews and Business Profile, WhatsApp, local SEO, LinkedIn, YouTube.
3. **India-first:** Hinglish and regional languages, festival calendar, rupee pricing, WhatsApp-first support.
4. **Be where the agents are (later):** publish a SillyMedia connector (an MCP server) so a client who already uses Duet or another agent can say "ask SillyMedia to make this week's posts", just as SocialPilot did.

### The hybrid model in the product

| | Self-serve | Done-with-you |
|---|---|---|
| Who writes | Sillu | Sillu |
| Who checks a post | The owner (Approvals) | A SillyMedia expert (Team desk), then the owner |
| Auto-scheduling | Optional toggle | Only after the expert's OK |
| Big jobs (shoot, ads, PR) | "Ask a human expert", billed per request | Included |

The **Team desk** page is where SillyMedia staff review posts and answer requests, so one person can look after many clients.

### Business model: hybrid, not pure software

Use the product to make the agency more profitable *and* sell it on its own:

| Plan | Price (suggested) | What's in it |
|---|---|---|
| **Starter** (self-serve) | ₹999–1,499/mo | AI posts, review replies, calendar, reminders, 1 brand |
| **Growth** | ₹3,999–4,999/mo | + auto-publishing, AI images, inbox, weekly report, 3 brands |
| **Done-with-you** | ₹12,000–20,000/mo | Growth + a SillyMedia manager who reviews and approves everything, monthly shoot plan |
| **Agency / white-label** | Custom | Other small agencies run *their* clients on your platform |

Your current agency clients move onto the platform first. The team handles 3–5x more clients per person, your margins go up, and the clients become your first case studies.

### Go-to-market
1. Move existing clients to the product (free for 2 months, in exchange for feedback and testimonials).
2. Pick **one or two niches first** (e.g. restaurants + salons in your city). Build templates and festival calendars for them. Niche beats generic.
3. A free tool for lead generation: a "Google review reply generator" page anyone can use without signing up; it asks for their number to send more.
4. WhatsApp-led onboarding and support. It's where MSME owners already are.
5. Partner with CA firms, POS/billing software vendors and local business associations for referrals.

## 2. Build vs buy: what powers each feature

You don't build AI models. You assemble the best ones behind one simple product, and the value is in the workflow, the brand memory and the local touch.

| Feature | Powered by | Notes |
|---|---|---|
| Captions, plans, review replies, chat agent | **Claude API** (Anthropic) | Already in the MVP. Strong at tone, Hinglish and following the brand. |
| Image generation | An image model API (e.g. Google Imagen/Gemini, OpenAI, Ideogram, Flux via fal/Replicate) | Claude writes the image prompt; the image model draws. Pick on cost and text-in-image quality. |
| Video generation | Veo, Runway, Kling, or similar | Expensive per clip: offer as credits, not unlimited. |
| Video editing (resize, subtitles, logo, music) | Templated rendering: **Remotion** (code) or Creatomate/Shotstack (API) | Most MSME reels are templates + footage, not fully AI video. This is cheaper and looks better. |
| Voiceover | ElevenLabs | You already have this set up. |
| Publishing to Instagram & Facebook | **Meta Graph API** (Instagram Content Publishing, Pages API) | Needs a Meta developer app and **App Review**: start this early, it takes weeks. Business/Creator IG accounts only. |
| Google reviews | **Google Business Profile API** | Needs access approval from Google; apply early. |
| WhatsApp reminders & messages | **WhatsApp Business Platform (Cloud API)** via Meta or a BSP (Gupshup, Interakt, AiSensy) | Template messages need approval; per-message fees apply. |
| Email | Gmail API / Microsoft Graph for inbox; Resend/SES for sending | OAuth with Google verification for Gmail scopes. |
| Scheduled and background jobs | A job queue (Inngest, Trigger.dev or BullMQ) | Runs "publish at 7pm", "send reminder", "check new reviews every hour". |
| Database & auth | **Supabase** (Postgres + auth + storage) | Replaces the MVP's JSON file. |
| Mobile app | **React Native (Expo)** | Reuses TypeScript and the same API. |

## 3. Architecture

```
 Web app (Next.js)  ─┐
 Mobile app (Expo)  ─┼──▶  API (Next.js route handlers)
 WhatsApp bot       ─┘           │
                                 ├── AI layer: Claude (text, agent), image/video models
                                 ├── Integrations: Meta, Google Business Profile, WhatsApp, Gmail
                                 ├── Job queue: scheduled posts, reminders, review polling
                                 └── Postgres (Supabase): brands, posts, reviews, reminders, usage
```

The **agent** is Claude with tools. Every capability (draft post, schedule, publish, reply to review, send WhatsApp) is a tool. New integrations are new tools, and the chat gets smarter without any UI work. Anything public-facing (publish, send, reply) goes through an **approval step** unless the owner has enabled auto-pilot for it.

## 4. Roadmap

### Phase 0: MVP (this repo, done)
- **Sillu**, the agent mascot, with moods and emoji reactions
- Morning brief (on demand, or daily at 8am IST from a scheduled job)
- Approvals inbox; settings for what Sillu may do on its own
- Hybrid: Self-serve vs Done-with-you plans, "Ask a human expert", and a Team desk for SillyMedia staff
- Brand profile used by every generation
- AI post generator (multi-variant captions, hashtags, visual idea, image prompt, best time)
- Google review reply drafts with sentiment and owner alerts
- Content calendar (drafts, scheduled, reminders)
- Silly Agent chat with tools: plan, draft, save, schedule, reply to reviews, set reminders

### Phase 1: make it real for clients (4–6 weeks)
- Supabase auth and multi-tenant database (one workspace per brand)
- **Apply for Meta App Review and Google Business Profile API access on day one**
- Image generation + brand kit (logo, colours, fonts) + platform sizes
- Approval flow: owner approves drafts from the app or WhatsApp
- Job queue for scheduled reminders; WhatsApp reminders via a BSP
- Usage metering per workspace (AI calls, images) and Razorpay subscriptions

### Phase 2: autopilot (6–10 weeks)
- Auto-publishing to Instagram and Facebook; Google Business Profile posts
- Live Google review sync, reply from the app, alerts for 1–3 star reviews
- Reel maker: templates + the client's footage + subtitles + music + voiceover
- Instagram/Facebook comments and DM inbox with suggested replies
- Weekly report with insights and next week's plan
- Indian festival and event calendar with ready-made campaign ideas per niche

### Phase 3: mobile app and scale
- Expo app (Android first): approvals, chat, calendar, push notifications
- SillyMedia connector (MCP server) so clients can use Sillu's tools from Claude Duet and other agents
- White-label for other agencies
- Ads helper (Meta ad copy, audiences, budget suggestions), with humans approving spend
- Vernacular expansion (Marathi, Tamil, Telugu, Bengali, Gujarati)

## 5. Costs to watch
- AI text is cheap per post; images and especially video are not. Sell video as credits.
- Cache the brand profile in prompts (already done in the agent) and batch bulk jobs like monthly plans.
- WhatsApp template messages are charged per conversation; bundle reminders into a daily digest.
- Track cost per workspace from day one so pricing stays profitable.

## 6. Risks
- **Platform approvals** (Meta, Google) are the critical path, not the code. Start them first.
- **Quality**: generic AI content is worse than no content. The brand profile, niche templates and the human-review plan are the moat.
- **Account safety**: never ask clients for passwords; use official OAuth only.
