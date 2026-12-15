"use client";

// Owner: Grace. Hero page, now showing the signed-in donor's own details.
import { useState } from "react";
import { BLOOD_TYPES, donorStats, saveBloodType, savePublicProfile, useDonor } from "@/lib/donor";
import type { BloodType } from "@/lib/sample-data";
import HeroHeader from "./_components/HeroHeader";
import PointsValue from "./_components/PointsValue";
import XpBar from "./_components/XpBar";

export default function ProfilePage() {
  const donor = useDonor();
  const stats = donorStats(donor);
  const [note, setNote] = useState("");

  async function onBloodType(value: string) {
    const result = await saveBloodType((value || null) as BloodType | null);
    setNote(result.ok ? "Saved" : result.error);
  }

  const rows: [string, React.ReactNode][] = [
    [
      "Blood type",
      <span key="bt" className="flex flex-wrap items-center justify-end gap-3">
        <select
          aria-label="Your blood type"
          className="px-input w-auto min-w-28 text-base"
          value={donor.bloodType ?? ""}
          disabled={donor.status !== "ready"}
          onChange={(e) => void onBloodType(e.target.value)}
        >
          <option value="">Not set yet</option>
          {BLOOD_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        {note && <span role="status" className="text-sm text-muted">{note}</span>}
      </span>,
    ],
    [
      "Profile",
      <label key="pub" className="flex min-h-11 cursor-pointer items-center justify-end gap-3 text-base font-normal">
        <span>Let other players see it</span>
        <input
          type="checkbox"
          className="size-6 accent-brand"
          checked={donor.publicProfile}
          disabled={donor.status !== "ready"}
          onChange={(e) => void savePublicProfile(e.target.checked).then((r) => setNote(r.ok ? "Saved" : r.error))}
        />
      </label>,
    ],
    ["Donations", String(donor.donations)],
    ["Level", String(stats.level)],
    ["Last quest", donor.lastDonation ?? "No donation yet"],
    ["Quest pts", <PointsValue key="pts" />],
  ];
  return (
    <div className="space-y-5">
      <HeroHeader name={donor.status === "loading" ? "…" : donor.name} stats={{ level: stats.level, donations: stats.donations }} />
      <XpBar level={stats.level} donations={stats.intoLevel} nextLevelAt={stats.nextLevelAt} />
      <dl className="px-card divide-y-4 divide-ink">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3 p-4">
            <dt className="px-h text-[0.6rem] text-muted">{k}</dt>
            <dd className="text-xl font-bold">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
