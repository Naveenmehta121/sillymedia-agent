# SillyMedia Agent

Meet **Sillu**, an AI marketing buddy for MSMEs and brands, with SillyMedia's human experts on call. Sillu writes posts, replies to Google reviews, plans the calendar, sends a morning brief and sets reminders, all in the brand's own voice. Nothing goes live without approval.

- `web/`: the web app (Next.js + TypeScript + Claude API)
- `docs/PROMPT.md`: the product brief
- `docs/PLAN.md`: strategy, architecture and roadmap
- `avatar/`: the Blender source for 3D Sillu

## Run it locally

You need Node.js 20 or newer and a Claude API key from https://platform.claude.com.

```bash
cd web
npm install
cp .env.example .env.local   # then put your key in ANTHROPIC_API_KEY
npm run dev
```

Open http://localhost:3000, fill in **Brand profile** first, then type what you need into the box on Home, or open **Chat with Sillu**.

Alternatively, instead of a key: `ant auth login` (ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart).

## What works today

| Feature | Status |
|---|---|
| Sillu: chat agent with a live 3D avatar, moods and emoji reactions | ✅ |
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

## Sillu in 3D

Sillu is a real 3D model built in Blender by `avatar/build_sillu.py` (no hand modelling, so it's easy to change colours or proportions and rebuild). The app animates it live with three.js: it blinks, follows the cursor, waves, jumps when a post is scheduled, pulses its antenna while thinking, and blushes at a ❤️.

It's built to stay smooth: the model is 126 KB, it stops rendering when scrolled out of view, drops resolution on slow devices, and shows a still image instead on devices without WebGL or with "reduce motion" turned on.

To rebuild it after editing the script (Blender 4.2 or newer; on Windows use the full path to `blender.exe`):

```bash
blender --background --python avatar/build_sillu.py
```

Then compress the model for the web:

```bash
npx @gltf-transform/cli optimize web/public/sillu.glb web/public/sillu.glb --compress meshopt --texture-compress false --join false --flatten false --instance false --palette false --simplify false
```

Keep `--join false --flatten false`: the app finds each part (eyes, arms, antenna…) by name. Open `avatar/sillu.blend` to tweak it by hand.
