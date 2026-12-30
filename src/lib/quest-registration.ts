"use client";

// Quest registration for the donor side. Accepted quests live in the shared reminders store
// (src/lib/reminders/store.ts), so the alert bell, the quest board and the quest pages always agree.
// The prototype allows one upcoming quest at a time (past accepted quests stay as history).
import { getTodayInMalaysia } from "@/lib/event-dates";
import { acceptQuest, cancelQuest, useReminders } from "@/lib/reminders/store";
import { useQuestEvents } from "@/lib/drives";

export function useQuestRegistration() {
  const accepted = useReminders().accepted;
  const today = getTodayInMalaysia();
  const { events } = useQuestEvents();
  // The donor's one upcoming quest, if any.
  const activeEvent = events.find((event) => accepted.includes(event.id) && event.date >= today);
  return { accepted, activeEvent, today, isAccepted: (eventId: string) => accepted.includes(eventId) };
}

export { acceptQuest, cancelQuest };
