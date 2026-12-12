import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AcceptedBadge, QuestCta } from "@/components/QuestAccepted";
import { events } from "@/lib/sample-data";

async function EventDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);
  if (!event) notFound();
  const left = event.slots - event.registered;
  const capacity = Math.min(100, Math.round((event.registered / event.slots) * 100));
  const completed = event.attended > 0;

  return (
    <div className="px-card space-y-5 p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="px-h text-[0.6rem] text-brand">
          {new Date(event.date).toLocaleDateString("en-MY", { dateStyle: "long" })}
        </p>
        <span className="flex flex-wrap gap-2">
          <AcceptedBadge questId={event.id} label="Quest accepted" />
          <span className={`px-h border-2 border-ink px-2 py-1 text-[0.45rem] ${completed ? "bg-blush" : "bg-gold"}`}>
            {completed ? "Quest completed" : "Quest available"}
          </span>
        </span>
      </div>
      <h1 className="text-3xl font-bold leading-tight md:text-4xl">{event.title}</h1>
      <p className="text-lg text-muted">{event.location} · {event.organiser}</p>
      <div className="grid grid-cols-2 gap-3 md:max-w-lg">
        <div className="border-4 border-ink bg-white p-3">
          <p className="px-h text-[0.5rem] text-muted">Slots left</p>
          <p className="px-h mt-2 text-base md:text-xl">{left}</p>
        </div>
        <div className="border-4 border-ink bg-gold p-3">
          <p className="px-h text-[0.5rem]">Reward</p>
          <p className="px-h mt-2 text-base md:text-xl">+1 XP</p>
        </div>
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted">{event.registered} of {event.slots} heroes registered</span>
          <span className="px-h text-[0.5rem] text-maroon">{capacity}% full</span>
        </div>
        <div
          className="h-4 border-4 border-ink bg-blush"
          role="progressbar"
          aria-label={`${capacity}% of quest slots registered`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={capacity}
        >
          <div className="h-full bg-brand" style={{ width: `${capacity}%` }} />
        </div>
      </div>
      {completed ? (
        <Link href="/events" className="px-btn px-btn-light">Back to quest board</Link>
      ) : (
        <QuestCta questId={event.id} />
      )}
    </div>
  );
}

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="px-card min-h-64 p-6" />}>
      <EventDetail params={params} />
    </Suspense>
  );
}
