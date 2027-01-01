# Product brief (refined prompt)

This is the original request rewritten as a clear brief, for building with an AI assistant or a dev team.

---

**Role:** You are a product strategist and senior full-stack engineer helping SillyMedia, an Indian social media marketing agency, turn its service into a software product.

**Context:**
Small businesses and brands are moving from agencies to AI tools. SillyMedia wants to stay relevant by building its own AI marketing product: an "AI marketing agent" that does what a social media agency does, at a price MSMEs (micro, small and medium businesses) can afford. It ships as a web app first, then a mobile app (Android first, then iOS).

**Who uses it:** Owners and small marketing teams at Indian MSMEs (shops, restaurants, clinics, salons, D2C brands, coaching centres, real estate), who are busy, not marketing experts, use WhatsApp all day, and write in English, Hindi or Hinglish.

**What the agent must do (in priority order):**
1. **Brand memory:** learn the business once (what it sells, city, audience, tone, languages, offers) and use it everywhere.
2. **Content creation:** generate post ideas, captions, hashtags, carousel copy and reel scripts for Instagram, Facebook, LinkedIn, Google Business Profile and WhatsApp Status.
3. **Visuals:** generate on-brand images and short videos and edit them (resize per platform, add logo, subtitles, music, voiceover).
4. **Planning and publishing:** a content calendar; schedule and auto-publish to Instagram and Facebook (Meta), Google Business Profile, LinkedIn and YouTube.
5. **Reputation:** fetch Google reviews, draft replies in the brand voice, flag negative reviews for the owner.
6. **Inbox:** triage Instagram/Facebook DMs, comments and email; draft replies; capture leads.
7. **Reminders and nudges:** remind the owner (in the app, on WhatsApp and by email) to approve posts, shoot content, follow up leads, and prepare for festivals and sales.
8. **Chat agent:** one chat window where the owner can ask for any of the above in plain language, and the agent does it with tools, asking for approval before publishing or sending anything.
9. **Reports:** a simple weekly report (reach, followers, reviews, leads) with next-week suggestions.

**Constraints:**
- Human-in-the-loop by default: nothing is published or sent without approval until the owner turns on auto-pilot.
- Use official APIs only (Meta Graph API, Google Business Profile API, WhatsApp Business Platform, Gmail API). No scraping, no password sharing.
- Costs per client must stay well under the subscription price; cache and reuse wherever possible.
- Pricing in INR, mobile-first UI, Hindi/Hinglish support.

**Deliverables:**
1. A strategy for how SillyMedia can win (positioning, pricing, go-to-market) instead of competing head-on with Canva, Buffer and ChatGPT.
2. An architecture and a phased roadmap (MVP → v1 → app).
3. A working MVP web app: brand profile, AI post generator, Google review reply generator, content calendar, and a chat agent with tools for drafting, scheduling and reminders.
