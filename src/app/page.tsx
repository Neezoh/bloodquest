import Link from "next/link";
import EventCard from "@/components/EventCard";
import FirstTimerBanner from "@/app/first-timer/_components/FirstTimerBanner";
import PixelDrop from "@/components/PixelDrop";
import SocialLinks from "@/components/SocialLinks";
import { donor, events } from "@/lib/sample-data";

export default function Home() {
  const segments = Array.from({ length: donor.nextLevelAt }, (_, i) => i < donor.donations);
  return (
    <div className="space-y-8">
      <section className="px-card-brand p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="px-h text-[0.6rem] opacity-90">Player: {donor.name}</p>
            <h1 className="px-h mt-3 text-base leading-relaxed md:text-xl">One Life,<br />One Quest</h1>
          </div>
          <PixelDrop size={56} />
        </div>

        <div className="mt-6 flex items-center justify-between">
          <span className="px-h text-[0.6rem]">LVL {donor.level}</span>
          <span className="px-h text-[0.6rem]">HP {donor.donations}/{donor.nextLevelAt}</span>
        </div>
        <div className="px-bar mt-2" style={{ gridTemplateColumns: `repeat(${segments.length}, 1fr)` }}>
          {segments.map((on, i) => <span key={i} data-on={on || undefined} />)}
        </div>
        <p className="mt-2 text-sm opacity-90">{donor.nextLevelAt - donor.donations} more donations to unlock Quest Star</p>

        <Link href="/events" className="px-btn px-btn-light mt-6">Start a quest</Link>
      </section>

      <FirstTimerBanner />

      <section>
        <h2 className="px-h mb-4 text-xs md:text-sm">Available quests</h2>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => <EventCard key={e.id} event={e} />)}
        </div>
      </section>

      <SocialLinks />

      <p className="text-center text-sm text-muted">
        Testing the app? <Link href="/feedback" className="underline">Give feedback</Link>
      </p>
    </div>
  );
}
