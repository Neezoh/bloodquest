import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { events } from "@/lib/sample-data";

async function EventDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);
  if (!event) notFound();
  return (
    <div className="px-card space-y-4 p-6">
      <p className="px-h text-[0.6rem] text-brand">{new Date(event.date).toDateString()}</p>
      <h1 className="text-3xl font-bold leading-tight">{event.title}</h1>
      <p className="text-muted">{event.location} · {event.organiser}</p>
      <div className="grid grid-cols-2 gap-3 md:max-w-sm">
        <div className="border-4 border-ink p-3">
          <p className="px-h text-[0.5rem] text-muted">Slots left</p>
          <p className="px-h mt-1 text-base">{event.slots - event.registered}</p>
        </div>
        <div className="border-4 border-ink bg-gold p-3">
          <p className="px-h text-[0.5rem]">Reward</p>
          <p className="px-h mt-1 text-base">+1 XP</p>
        </div>
      </div>
      <Link href={`/events/${event.id}/register`} className="px-btn px-btn-brand">Accept quest</Link>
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
