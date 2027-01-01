import { generateBrief } from "./generators";
import { getBrand, getBrief, getSettings, saveBrief, snapshot, todayIn } from "./store";

/** Today's brief, generating it if it doesn't exist yet (or if forced). */
export async function ensureBrief(force = false) {
  const settings = await getSettings();
  const date = todayIn(settings.timezone);
  if (!force) {
    const existing = await getBrief(date);
    if (existing) return existing;
  }
  const db = await snapshot();
  const weekday = new Intl.DateTimeFormat("en-IN", { timeZone: settings.timezone, weekday: "long" }).format(new Date());
  const content = await generateBrief(await getBrand(), {
    date,
    weekday,
    posts: db.posts,
    reminders: db.reminders,
    expertRequests: db.expertRequests,
  });
  return saveBrief({ ...content, date, createdAt: new Date().toISOString() });
}
