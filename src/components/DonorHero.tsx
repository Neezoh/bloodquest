"use client";

import Link from "next/link";
import PixelDrop from "@/components/PixelDrop";
import { donorStats, useDonor } from "@/lib/donor";

/** The red hero card on the home page, showing the signed-in donor's own name, level and progress. */
export default function DonorHero() {
  const donor = useDonor();
  const { level, intoLevel, nextLevelAt } = donorStats(donor);
  const segments = Array.from({ length: nextLevelAt }, (_, i) => i < intoLevel);
  const left = nextLevelAt - intoLevel;

  return (
    <section className="px-card-brand p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="px-h text-[0.6rem] opacity-90">Player: {donor.status === "loading" ? "…" : donor.name}</p>
          <h1 className="px-h mt-3 text-base leading-relaxed md:text-xl">One Life,<br />One Quest</h1>
        </div>
        <PixelDrop size={56} />
      </div>

      <div className="mt-6 flex items-center justify-between">
        <span className="px-h text-[0.6rem]">LVL {level}</span>
        <span className="px-h text-[0.6rem]">HP {intoLevel}/{nextLevelAt}</span>
      </div>
      <div className="px-bar mt-2" style={{ gridTemplateColumns: `repeat(${segments.length}, 1fr)` }}>
        {segments.map((on, i) => <span key={i} data-on={on || undefined} />)}
      </div>
      <p className="mt-2 text-sm opacity-90">
        {donor.donations === 0
          ? "Your first donation starts your journey."
          : `${left} more ${left === 1 ? "donation" : "donations"} to reach level ${level + 1}`}
      </p>

      <Link href="/events" className="px-btn px-btn-light mt-6">Start a quest</Link>
    </section>
  );
}
