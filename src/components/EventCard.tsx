"use client";

import Link from "next/link";
import type { DonationEvent } from "@/lib/sample-data";
import { AcceptedBadge, useAccepted } from "@/components/QuestAccepted";
import { isRegistrationClosed } from "@/lib/drives";
import { getTodayInMalaysia } from "@/lib/event-dates";

export default function EventCard({ event }: { event: DonationEvent }) {
  const left = event.slots - event.registered;
  const date = new Date(event.date).toLocaleDateString("en-MY", { day: "numeric", month: "short" });
  const accepted = useAccepted(event.id);
  // A quest that has passed is only "Completed" for someone who joined it; for everyone else it simply ended.
  const ended = event.date < getTodayInMalaysia();
  const completed = ended && accepted;
  const closed = !accepted && isRegistrationClosed(event, getTodayInMalaysia());
  const full = !accepted && left <= 0;
  const capacity = Math.min(100, Math.round((event.registered / event.slots) * 100));

  return (
    <Link
      href={`/events/${event.id}`}
      className={`px-card flex min-h-64 flex-col p-5 transition-transform hover:-translate-y-1 ${accepted ? "border-brand!" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="px-h text-[0.6rem] text-brand">{date}</span>
        <span className="flex flex-wrap justify-end gap-2">
          <AcceptedBadge questId={event.id} />
          <span className={`px-h border-2 border-ink px-2 py-1 text-[0.45rem] ${ended || closed || full ? "bg-blush" : "bg-gold"}`}>
            {completed ? "Completed" : ended ? "Ended" : closed ? "Closed" : full ? "Full" : "Available"}
          </span>
        </span>
      </div>
      <h3 className="mt-3 text-2xl font-bold leading-tight">{event.title}</h3>
      <p className="mt-1 text-muted">{event.location} · {event.organiser}</p>
      <div className="mt-auto pt-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted">{event.registered} registered</span>
          <span className="px-h text-[0.5rem] text-maroon">{left} slots left</span>
        </div>
        <div
          className="h-3 border-3 border-ink bg-blush"
          role="progressbar"
          aria-label={`${capacity}% of quest slots registered`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={capacity}
        >
          <div className="h-full bg-brand" style={{ width: `${capacity}%` }} />
        </div>
        <p className="px-h mt-3 text-[0.5rem] text-maroon">Reward: +1 XP</p>
      </div>
    </Link>
  );
}
