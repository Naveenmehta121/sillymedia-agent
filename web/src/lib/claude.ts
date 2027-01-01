import Anthropic from "@anthropic-ai/sdk";
import type { Brand } from "./store";

// Resolves credentials from ANTHROPIC_API_KEY (or an `ant auth login` profile).
export const client = new Anthropic();

export const MODEL = "claude-opus-5-6";

// If the main model declines a request, the API re-runs it on a fallback
// model inside the same call instead of returning nothing.
export const FALLBACK = {
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default" as const,
};

export function brandContext(brand: Brand | null): string {
  if (!brand) {
    return "No brand profile has been saved yet. Ask the owner for the basics (business name, what they sell, city, audience) before producing final content.";
  }
  return [
    `Business: ${brand.name}`,
    `Industry: ${brand.industry}`,
    `City / market: ${brand.city}`,
    `Target audience: ${brand.audience}`,
    `Brand tone: ${brand.tone}`,
    `Products / services: ${brand.offerings}`,
    `Languages to write in: ${brand.languages}`,
    brand.website && `Website: ${brand.website}`,
    brand.instagram && `Instagram: ${brand.instagram}`,
    brand.notes && `Other notes: ${brand.notes}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export const MARKETER_PERSONA = `You are the in-house marketing team of SillyMedia, working for small and medium businesses (MSMEs) and brands, most of them in India.
You write like a sharp, practical social media manager: short, specific, local, and never generic. You know Instagram, Facebook, WhatsApp, Google Business Profile, YouTube Shorts and LinkedIn, and what works on each.
Match the brand's tone and languages exactly. When Hinglish is requested, write natural Roman-script Hinglish, the way people actually text.
Never invent facts about the business (prices, offers, awards, addresses). If something is needed and unknown, leave a clear placeholder like [PRICE] or ask.`;
