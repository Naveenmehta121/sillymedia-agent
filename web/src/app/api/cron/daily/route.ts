// Called once a morning by a scheduler (vercel.json, or any cron service).
// Protected by CRON_SECRET, sent as "Authorization: Bearer <secret>".
// Later: also send the brief to the owner on WhatsApp and fire due reminders.
import { ensureBrief } from "@/lib/brief";
import { errorResponse } from "@/lib/http";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const brief = await ensureBrief();
    return Response.json({ ok: true, date: brief.date });
  } catch (err) {
    return errorResponse(err);
  }
}
