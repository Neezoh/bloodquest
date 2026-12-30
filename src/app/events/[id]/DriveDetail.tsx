"use client";

import Link from "next/link";
import EventDetails from "@/components/EventDetails";
import { useQuestEvents } from "@/lib/drives";

/** Quest page for a drive an organiser published: it is looked up in the browser. */
export default function DriveDetail({ id }: { id: string }) {
  const { events, status } = useQuestEvents();
  const event = events.find((e) => e.id === id);
  if (event) return <EventDetails event={event} />;
  if (status === "loading") return <div className="px-card min-h-64 p-6" />;
  return (
    <div className="px-card space-y-4 p-6">
      <p role="status">{status === "error" ? "Could not load this quest. Please refresh the page." : "Quest not found."}</p>
      <Link href="/events" className="px-btn px-btn-brand">Back to quest board</Link>
    </div>
  );
}
