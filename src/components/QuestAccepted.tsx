"use client";

import { useDriveJoined } from "@/lib/drives";
import { useReminders } from "@/lib/reminders/store";

// Whether the signed-in donor has accepted this quest. Organisers' drives are checked against the database,
// sample quests against this browser (see the reminders store).
export function useAccepted(questId: string) {
  const joined = useDriveJoined(questId);
  const local = useReminders().accepted.includes(questId);
  return joined ?? local;
}

export function AcceptedBadge({ questId, label = "Accepted" }: { questId: string; label?: string }) {
  if (!useAccepted(questId)) return null;
  return <span className="px-h border-2 border-ink bg-brand px-2 py-1 text-[0.45rem] text-white">{label}</span>;
}
