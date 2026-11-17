import EventCard from "@/components/EventCard";
import { events } from "@/lib/sample-data";

export default function EventsPage() {
  return (
    <div className="space-y-5">
      <h1 className="px-h text-sm md:text-lg">Quest board</h1>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {events.map((e) => <EventCard key={e.id} event={e} />)}
      </div>
    </div>
  );
}
