"use client";

import { useState } from "react";
import EventCard from "@/components/EventCard";
import { useReminders } from "@/lib/reminders/store";
import { events } from "@/lib/sample-data";

type QuestFilter = "All" | "Upcoming" | "Accepted" | "Completed";

export default function EventsPage() {
  const [filter, setFilter] = useState<QuestFilter>("All");
  const acceptedIds = useReminders().accepted;
  const accepted = events.filter((event) => acceptedIds.includes(event.id));
  const completed = events.filter((event) => event.attended > 0);
  const upcoming = events.filter((event) => event.attended === 0);
  const visibleEvents =
    filter === "Completed"
      ? completed
      : filter === "Upcoming"
        ? upcoming
        : filter === "Accepted"
          ? accepted
          : events;

  return (
    <div className="space-y-6">
      <header>
        <p className="px-h text-[0.55rem] text-brand">Donation missions</p>
        <h1 className="px-h mt-2 text-sm md:text-lg">Quest board</h1>
      </header>

      <section className="grid grid-cols-3 gap-3" aria-label="Quest summary">
        <div className="px-card p-3 text-center md:p-4">
          <p className="px-h text-base md:text-xl">{events.length}</p>
          <p className="mt-1 text-xs text-muted md:text-sm">All quests</p>
        </div>
        <div className="px-card p-3 text-center md:p-4">
          <p className="px-h text-base md:text-xl">{upcoming.length}</p>
          <p className="mt-1 text-xs text-muted md:text-sm">Available</p>
        </div>
        <div className="px-card p-3 text-center md:p-4">
          <p className="px-h text-base md:text-xl">{completed.length}</p>
          <p className="mt-1 text-xs text-muted md:text-sm">Completed</p>
        </div>
      </section>

      <div className="flex flex-wrap gap-2" aria-label="Filter quests">
        {(["All", "Upcoming", "Accepted", "Completed"] as QuestFilter[]).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            aria-pressed={filter === option}
            className={`px-h min-h-11 border-4 px-3 text-[0.55rem] ${
              filter === option
                ? "border-ink bg-brand text-white shadow-[3px_3px_0_#3a0f14]"
                : "border-ink bg-white text-muted"
            }`}
          >
            {option}{option === "Accepted" ? ` (${accepted.length})` : ""}
          </button>
        ))}
      </div>

      {visibleEvents.length === 0 && (
        <p className="border-4 border-ink bg-white p-4 text-muted">
          {filter === "Accepted" ? "You haven't accepted any quests yet. Open a quest and tap Accept quest." : "No quests here yet."}
        </p>
      )}

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visibleEvents.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
}
