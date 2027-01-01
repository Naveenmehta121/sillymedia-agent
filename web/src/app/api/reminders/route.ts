import { listReminders } from "@/lib/store";

export async function GET() {
  return Response.json({ reminders: await listReminders() });
}
