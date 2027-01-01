# SillyMedia Agent

Meet **Sillu**, an AI marketing buddy for MSMEs and brands, with SillyMedia's human experts on call. Sillu writes posts, replies to Google reviews, plans the calendar, sends a morning brief and sets reminders, all in the brand's own voice. Nothing goes live without approval.

- `web/`: the web app (Next.js + TypeScript + Claude API)
- `docs/PROMPT.md`: the product brief
- `docs/PLAN.md`: strategy, architecture and roadmap

## Run it locally

You need Node.js 20 or newer and a Claude API key from https://platform.claude.com.

```bash
cd web
npm install
cp .env.example .env.local   # then put your key in ANTHROPIC_API_KEY
npm run dev
```

Open http://localhost:3000, fill in **Brand profile** first, then try **Create post**, **Review replies** and **Silly Agent**.

Alternatively, instead of a key: `ant auth login` (ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart).

## What works today

| Feature | Status |
|---|---|
| Sillu: chat agent with moods and emoji reactions | ✅ |
| Morning brief (button, or daily scheduled job) | ✅ |
| Approvals inbox + "let Sillu schedule on its own" setting | ✅ |
| Hybrid plans: Self-serve / Done-with-you, Ask a human expert, Team desk for staff | ✅ |
| Brand profile (used by every generation) | ✅ |
| AI post generator: captions, hashtags, visual idea, image prompt, best time | ✅ |
| Google review reply drafts (paste a review) | ✅ |
| Content calendar: drafts, scheduled posts, reminders | ✅ |
| Auto-publishing to Instagram/Facebook, live Google reviews, AI images/video, WhatsApp/email | 🔜 see docs/PLAN.md |

The daily brief runs from `/api/cron/daily` (set `CRON_SECRET`; `vercel.json` schedules it for 8:00 IST on Vercel). The Team desk has no staff login yet, so don't expose it publicly until auth is added.

Data is stored in `web/data/db.json` for now. That's fine on one machine, but move it to Postgres (Supabase) before hosting for clients.

The AI runs on Claude Opus 5.6, which requires 30-day data retention on your Anthropic account. If a request is declined, it automatically falls back to another Claude model.
