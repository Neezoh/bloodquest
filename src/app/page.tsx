import Link from "next/link";
import AvailableQuests from "@/components/AvailableQuests";
import FirstTimerBanner from "@/app/first-timer/_components/FirstTimerBanner";
import DocSays from "@/components/DocSays";
import DonorHero from "@/components/DonorHero";
import SocialLinks from "@/components/SocialLinks";

export default function Home() {
  return (
    <div className="space-y-8">
      <DocSays />

      <DonorHero />

      <FirstTimerBanner />

      <AvailableQuests />

      <SocialLinks />

      <p className="text-center text-sm text-muted">
        Testing the app? <Link href="/feedback" className="underline">Give feedback</Link>
      </p>
    </div>
  );
}
