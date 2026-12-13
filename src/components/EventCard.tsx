import Link from "next/link";
import type { DonationEvent } from "@/lib/sample-data";

export default function EventCard({
  event,
  status,
}: {
  event: DonationEvent;
  status?: "Accepted" | "Completed";
}) {
  const left = event.slots - event.registered;
  const date = new Date(event.date).toLocaleDateString("en-MY", { day: "numeric", month: "short" });
  return (
    <Link
      href={`/events/${event.id}`}
      className={`px-card block p-5 transition-transform hover:-translate-y-1 ${status === "Accepted" ? "px-card-accepted bg-blush" : ""}`}
    >
      <div className="flex items-center justify-between">
        <span className="px-h text-[0.6rem] text-brand">{date}</span>
        <div className="flex items-center gap-2">
          {status && <span className="px-h border-2 border-ink bg-blush px-2 py-1 text-[0.5rem]">{status}</span>}
          <span className="px-h border-2 border-ink bg-gold px-2 py-1 text-[0.5rem]">+1 XP</span>
        </div>
      </div>
      <h3 className="mt-3 text-2xl font-bold leading-tight">{event.title}</h3>
      <p className="mt-1 text-muted">{event.location} · {event.organiser}</p>
      <p className="px-h mt-4 text-[0.6rem] text-maroon">{left} slots left</p>
    </Link>
  );
}
