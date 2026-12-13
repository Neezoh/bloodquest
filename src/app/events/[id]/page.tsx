import { notFound } from "next/navigation";
import { Suspense } from "react";
import EventDetails from "@/components/EventDetails";
import { events } from "@/lib/sample-data";

async function EventDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);
  if (!event) notFound();
  return <EventDetails event={event} />;
}

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="px-card min-h-64 p-6" />}>
      <EventDetail params={params} />
    </Suspense>
  );
}
