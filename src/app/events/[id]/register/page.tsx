"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import PixelDrop from "@/components/PixelDrop";
import { events } from "@/lib/sample-data";
import { acceptQuest, useReminders } from "@/lib/reminders/store";

export default function RegisterPage() {
  const { id } = useParams<{ id: string }>();
  const event = events.find((e) => e.id === id);
  const done = useReminders().accepted.includes(id);
  if (!event) return <p>Event not found.</p>;

  if (done)
    return (
      <div className="px-card space-y-5 p-6 text-center">
        <div className="flex justify-center"><PixelDrop size={64} /></div>
        <h1 className="px-h text-sm md:text-base">Quest accepted!</h1>
        <p className="text-muted">We&apos;ll remind you before {event.title}.</p>
        <Link href="/events" className="px-btn px-btn-brand">Back to quest board</Link>
      </div>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        acceptQuest(event.id);
      }}
      className="px-card space-y-5 p-6"
    >
      <p className="px-h text-[0.55rem] text-brand">Quest registration</p>
      <h1 className="px-h text-xs leading-relaxed md:text-sm">Join: {event.title}</h1>
      <p className="border-l-4 border-gold pl-3 text-muted">
        Prototype only: this browser remembers the quest you accept, not your name or blood type. Do not enter real
        personal data.
      </p>
      <label className="block">
        <span className="px-h text-[0.6rem]">Hero name</span>
        <input required className="px-input mt-2" />
      </label>
      <label className="block">
        <span className="px-h text-[0.6rem]">Blood type</span>
        <select className="px-input mt-2">
          {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Not sure"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" required className="size-6 accent-brand" />
        <span>Remind me about this event</span>
      </label>
      <button className="px-btn px-btn-brand w-full md:w-auto">Confirm</button>
    </form>
  );
}
