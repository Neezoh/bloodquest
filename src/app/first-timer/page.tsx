import type { Metadata } from "next";
import FirstTimerQuest from "./_components/FirstTimerQuest";

export const metadata: Metadata = { title: "Your first quest | BloodQuest" };

export default function FirstTimerPage() {
  return <FirstTimerQuest />;
}
