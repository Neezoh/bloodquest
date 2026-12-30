"use client";

// Quest board (from Wan's PR #19), reading accepted quests from the shared reminders store.
import { useState } from "react";
import EventCard from "@/components/EventCard";
import { useQuestEvents } from "@/lib/drives";
import { useQuestRegistration } from "@/lib/quest-registration";

type QuestFilter = "all" | "upcoming" | "accepted" | "completed";

const filters: { id: QuestFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "accepted", label: "Accepted" },
  { id: "completed", label: "Completed" },
];

export default function QuestBoard() {
  const { events, status } = useQuestEvents();
  const { today, activeEvent, isAccepted } = useQuestRegistration();
  const [filter, setFilter] = useState<QuestFilter>("all");

  // "Completed" means the donor joined the quest and its date has passed. Other past quests just ended.
  const completedEvents = events.filter((event) => event.date < today && isAccepted(event.id));
  const upcomingEvents = events.filter((event) => event.date >= today);
  const acceptedEvents = events.filter((event) => isAccepted(event.id));
  const availableCount = upcomingEvents.filter(
    (event) => event.id === activeEvent?.id || event.slots > event.registered,
  ).length;
  const filteredEvents =
    filter === "upcoming" ? upcomingEvents : filter === "accepted" ? acceptedEvents : filter === "completed" ? completedEvents : events;

  return (
    <div className="space-y-5">
      <header>
        <p className="px-h text-[0.55rem] text-brand">Donation missions</p>
        <h1 className="px-h mt-2 text-sm md:text-lg">Quest board</h1>
      </header>

      {status === "error" && (
        <p className="border-4 border-ink bg-blush p-4 text-maroon" role="alert">
          Could not load the latest blood drives. Please refresh the page.
        </p>
      )}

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

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter quests">
        {filters.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            className={`px-h min-h-11 border-4 border-ink px-3 text-[0.55rem] ${
              filter === id ? "bg-brand text-white shadow-[3px_3px_0_#3a0f14]" : "bg-white text-muted"
            }`}
            onClick={() => setFilter(id)}
          >
            {label}
            {id === "accepted" ? ` (${acceptedEvents.length})` : ""}
          </button>
        ))}
      </div>

      {filteredEvents.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="px-card space-y-3 p-5" role="status">
          <p>
            {filter === "accepted"
              ? "You haven't accepted any quests yet. Open a quest and tap Accept quest."
              : filter === "upcoming"
                ? "There are no upcoming quests."
                : "You have not completed a quest yet. Join one and it will show here once it is done."}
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
