import { Suspense } from "react";
import DriveDetail from "./DriveDetail";
import EventDetails from "@/components/EventDetails";
import { events } from "@/lib/sample-data";

async function EventDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);
  return event ? <EventDetails event={event} /> : <DriveDetail id={id} />;
}

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="px-card min-h-64 p-6" />}>
      <EventDetail params={params} />
    </Suspense>
  );
}
