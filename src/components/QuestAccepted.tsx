"use client";

import Link from "next/link";
import { useReminders } from "@/lib/reminders/store";

// Whether the signed-in donor has accepted this quest. It is remembered in this browser (see the reminders store).
export function useAccepted(questId: string) {
  return useReminders().accepted.includes(questId);
}

export function AcceptedBadge({ questId, label = "Accepted" }: { questId: string; label?: string }) {
  if (!useAccepted(questId)) return null;
  return <span className="px-h border-2 border-ink bg-brand px-2 py-1 text-[0.45rem] text-white">{label}</span>;
}

// Call to action on the quest page: "Accept quest", or a clear accepted state if already accepted.
export function QuestCta({ questId }: { questId: string }) {
  if (useAccepted(questId)) {
    return (
      <div className="space-y-3">
        <p className="px-h border-4 border-ink bg-blush p-3 text-[0.55rem] leading-relaxed text-maroon" role="status">
          You accepted this quest. We&apos;ll remind you before it starts.
        </p>
        <Link href="/events" className="px-btn px-btn-light">Back to quest board</Link>
      </div>
    );
  }
  return <Link href={`/events/${questId}/register`} className="px-btn px-btn-brand">Accept quest</Link>;
}
