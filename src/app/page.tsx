import Link from "next/link";
import EventCard from "@/components/EventCard";
import FirstTimerBanner from "@/app/first-timer/_components/FirstTimerBanner";
import DocSays from "@/components/DocSays";
import DonorHero from "@/components/DonorHero";
import SocialLinks from "@/components/SocialLinks";
import { events } from "@/lib/sample-data";

export default function Home() {
  return (
    <div className="space-y-8">
      <DocSays />

      <DonorHero />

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
