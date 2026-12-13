"use client";

import { useState, useSyncExternalStore } from "react";
import EventCard from "@/components/EventCard";
import { getTodayInMalaysia } from "@/lib/event-dates";
import type { DonationEvent } from "@/lib/sample-data";
import {
  clearQuestRegistration,
  getQuestRegistrationSnapshot,
  getServerQuestRegistrationSnapshot,
  parseQuestRegistration,
  subscribeToQuestRegistration,
} from "@/lib/quest-registration";

type QuestFilter = "all" | "upcoming" | "accepted" | "completed";

const filters: { id: QuestFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "accepted", label: "Accepted" },
  { id: "completed", label: "Completed" },
];

export default function QuestBoard({ events }: { events: DonationEvent[] }) {
  const savedSnapshot = useSyncExternalStore(
    subscribeToQuestRegistration,
    getQuestRegistrationSnapshot,
    getServerQuestRegistrationSnapshot,
  );
  const [filter, setFilter] = useState<QuestFilter>("all");
  const [operationError, setOperationError] = useState("");
  const today = getTodayInMalaysia();
  let savedEventId: string | null = null;
  let registrationError = operationError;

  try {
    const registration = parseQuestRegistration(savedSnapshot);
    if (registration && events.some((event) => event.id === registration.eventId)) {
      savedEventId = registration.eventId;
    } else if (registration) {
      registrationError = "Your saved quest is no longer on the quest board.";
    }
  } catch (error) {
    registrationError = error instanceof Error ? error.message : "Could not read your saved quest.";
  }

  const completedEvents = events.filter((event) => event.date < today);
  const upcomingEvents = events.filter((event) => event.date >= today);
  const acceptedEvent = upcomingEvents.find((event) => event.id === savedEventId);
  const availableCount = registrationError
    ? 0
    : upcomingEvents.filter(
        (event) => event.id === acceptedEvent?.id || event.slots > event.registered,
      ).length;
  const filteredEvents = events.filter((event) => {
    if (filter === "upcoming") return event.date >= today;
    if (filter === "accepted") return event.id === acceptedEvent?.id;
    if (filter === "completed") return event.date < today;
    return true;
  });

  function clearSavedQuest() {
    try {
      clearQuestRegistration();
      setOperationError("");
    } catch (error) {
      setOperationError(error instanceof Error ? error.message : "Could not clear the saved quest.");
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="px-h text-sm md:text-lg">Quest board</h1>

      <dl className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="px-card min-w-0 space-y-2 bg-white p-2 sm:p-4">
          <dt className="px-h break-words text-[0.42rem] leading-relaxed text-muted sm:text-[0.55rem]">All quests</dt>
          <dd className="px-h text-xl sm:text-2xl">{events.length}</dd>
        </div>
        <div className="px-card min-w-0 space-y-2 bg-white p-2 sm:p-4">
          <dt className="px-h break-words text-[0.42rem] leading-relaxed text-muted sm:text-[0.55rem]">Available quests</dt>
          <dd className="px-h text-xl sm:text-2xl">{availableCount}</dd>
        </div>
        <div className="px-card min-w-0 space-y-2 bg-white p-2 sm:p-4">
          <dt className="px-h break-words text-[0.42rem] leading-relaxed text-muted sm:text-[0.55rem]">Completed quests</dt>
          <dd className="px-h text-xl sm:text-2xl">{completedEvents.length}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3" role="group" aria-label="Filter quests">
        {filters.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            className={`px-btn ${filter === id ? "px-btn-brand" : "px-btn-light"}`}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {registrationError && (
        <div className="px-card space-y-3 bg-blush p-4" role="alert">
          <p>{registrationError}</p>
          <button type="button" className="px-btn px-btn-brand" onClick={clearSavedQuest}>
            Clear saved quest
          </button>
        </div>
      )}

      {filteredEvents.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              status={
                event.id === acceptedEvent?.id
                  ? "Accepted"
                  : event.date < today
                    ? "Completed"
                    : undefined
              }
            />
          ))}
        </div>
      ) : (
        <div className="px-card space-y-3 p-5" role="status">
          <p>
            {filter === "accepted"
              ? "You have not accepted a quest yet."
              : filter === "upcoming"
                ? "There are no upcoming quests."
                : "There are no completed quests yet."}
          </p>
          {filter === "accepted" && (
            <button type="button" className="px-btn px-btn-brand" onClick={() => setFilter("upcoming")}>
              Browse upcoming quests
            </button>
          )}
        </div>
      )}
    </div>
  );
}
