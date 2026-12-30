"use client";

// Quest registration for the donor side. Accepted sample quests live in the shared reminders store
// (src/lib/reminders/store.ts); sign-ups for organisers' drives live in the database (src/lib/drives.ts).
// The prototype allows one upcoming quest at a time (past accepted quests stay as history).
import { getTodayInMalaysia } from "@/lib/event-dates";
import { acceptQuest, cancelQuest as cancelSampleQuest, useReminders } from "@/lib/reminders/store";
import { isSampleQuest, leaveDrive, useQuestEvents } from "@/lib/drives";

export function useQuestRegistration() {
  const accepted = useReminders().accepted;
  const today = getTodayInMalaysia();
  const { events } = useQuestEvents();
  // The donor's one upcoming quest, if any.
  const isAccepted = (eventId: string) => {
    const joined = events.find((event) => event.id === eventId)?.drive?.joined;
    return joined ?? accepted.includes(eventId);
  };
  const activeEvent = events.find((event) => isAccepted(event.id) && event.date >= today);
  return { activeEvent, today, isAccepted };
}

export async function cancelQuest(questId: string) {
  if (isSampleQuest(questId)) cancelSampleQuest(questId);
  else await leaveDrive(questId);
}

export { acceptQuest };
