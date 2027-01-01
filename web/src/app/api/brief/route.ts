import { getBrief, getSettings, todayIn } from "@/lib/store";
import { ensureBrief } from "@/lib/brief";
import { errorResponse } from "@/lib/http";

export async function GET() {
  const settings = await getSettings();
  return Response.json({ brief: await getBrief(todayIn(settings.timezone)) });
}

// Generate (or regenerate) today's brief on demand.
export async function POST() {
  try {
    return Response.json({ brief: await ensureBrief(true) });
  } catch (err) {
    return errorResponse(err);
  }
}
