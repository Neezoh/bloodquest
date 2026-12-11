// Owner: Grace. Quest timing and reminder wording, shared by organiser and donor screens.
import { events, type DonationEvent } from "@/lib/sample-data";

export type Quest = DonationEvent & { start: number; end: number };

/** Sample events have no times, so the prototype assumes 09:00 to 13:00 Malaysia time. */
const at = (date: string, time: string) => new Date(`${date}T${time}:00+08:00`).getTime();

// To add Supabase drives later, merge them into this list.
export const quests: Quest[] = events.map((e) => ({ ...e, start: at(e.date, "09:00"), end: at(e.date, "13:00") }));

export const findQuest = (id: string) => quests.find((q) => q.id === id);

export type AutoTrigger = "24h" | "3h" | "post";
export type Trigger = AutoTrigger | "manual";

export const HOUR = 3_600_000;

export const autoTriggers: { id: AutoTrigger; label: string }[] = [
  { id: "24h", label: "24h before quest" },
  { id: "3h", label: "3h before quest" },
  { id: "post", label: "Post-event reward notice" },
];

export const triggerLabel: Record<Trigger, string> = { "24h": "Auto 24h", "3h": "Auto 3h", post: "Auto post-event", manual: "Manual" };

export const DEFAULT_NOTE = "Drink plenty of water, eat a proper meal and sleep well before you donate.";

export function isDue(trigger: AutoTrigger, quest: Quest, now: number) {
  if (trigger === "24h") return now >= quest.start - 24 * HOUR && now < quest.start - 3 * HOUR;
  if (trigger === "3h") return now >= quest.start - 3 * HOUR && now < quest.start;
  return now >= quest.end;
}

/** The moment the demo time-skip jumps to for a trigger. */
export function dueAt(trigger: AutoTrigger, quest: Quest) {
  if (trigger === "24h") return quest.start - 24 * HOUR;
  if (trigger === "3h") return quest.start - 3 * HOUR;
  return quest.end;
}

export function messageFor(trigger: Trigger, quest: Quest, note: string) {
  if (trigger === "24h") return `${quest.title} is in 24 hours. ${note}`;
  if (trigger === "3h") return `${quest.title} starts in 3 hours. ${note}`;
  if (trigger === "post")
    return `Quest complete! Thank you for answering the call at ${quest.title}. The organiser will share post-event reward details.`;
  return note;
}

export function formatDateTime(ms: number) {
  return new Date(ms).toLocaleString("en-MY", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kuala_Lumpur",
  });
}
