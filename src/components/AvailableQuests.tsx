"use client";

import Link from "next/link";
import EventCard from "@/components/EventCard";
import { getTodayInMalaysia } from "@/lib/event-dates";
import { useQuestEvents } from "@/lib/drives";

/** Home page list: only quests that have not happened yet. */
export default function AvailableQuests() {
  const today = getTodayInMalaysia();
  const { events, status } = useQuestEvents();
  const upcoming = events.filter((e) => e.date >= today);
  return (
    <section>
      <h2 className="px-h mb-4 text-xs md:text-sm">Available quests</h2>
      {status === "loading" && upcoming.length === 0 ? (
        <p className="px-card p-5 text-muted" role="status">Loading quests...</p>
      ) : upcoming.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((e) => <EventCard key={e.id} event={e} />)}
        </div>
      ) : (
        <p className="px-card p-5 text-muted" role="status">
          No upcoming quests right now. New blood drives are announced on our socials, or browse the{" "}
          <Link href="/events" className="underline">quest board</Link>.
        </p>
      )}
    </section>
  );
}
