import { z } from "zod";
import { getSettings, saveSettings } from "@/lib/store";

const Input = z.object({
  plan: z.enum(["self_serve", "done_with_you"]).optional(),
  autoSchedulePosts: z.boolean().optional(),
  timezone: z.string().optional(),
});

export async function GET() {
  return Response.json({ settings: await getSettings() });
}

export async function POST(req: Request) {
  const parsed = Input.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: "Invalid settings." }, { status: 400 });
  if (parsed.data.timezone) {
    try {
      new Intl.DateTimeFormat("en", { timeZone: parsed.data.timezone });
    } catch {
      return Response.json({ error: "Unknown timezone." }, { status: 400 });
    }
  }
  return Response.json({ settings: await saveSettings(parsed.data) });
}
