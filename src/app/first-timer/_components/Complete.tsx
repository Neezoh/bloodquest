"use client";

import { useEffect } from "react";
import Link from "next/link";
import { playSound } from "@/lib/sound";
import { FIRST_TIMER_BONUS, useFirstTimer } from "@/lib/first-timer/store";
import { myths } from "@/lib/first-timer/content";
import PixelIcon from "./PixelIcon";
import { XP_PER_CORRECT } from "./MythFact";

export default function Complete({ newBonus, onReplay }: { newBonus: boolean; onReplay: () => void }) {
  const { bestScore, bestStreak } = useFirstTimer();
  useEffect(() => {
    if (newBonus) playSound("levelup");
  }, [newBonus]);

  return (
    <section className="space-y-5" aria-label="Quest complete">
      <div className="px-card-brand space-y-4 p-6 text-center">
        <div className="flex justify-center">
          <div className="px-bob">
            <PixelIcon name="shield" scale={8} />
          </div>
        </div>
        <p className="px-h text-[0.55rem] opacity-90">Quest complete</p>
        <h2 className="px-h text-sm leading-relaxed md:text-lg">First-Timer Ready!</h2>
        <p className="text-sm">You checked your readiness, learned what happens on the day and busted the myths.</p>
        <div className="grid grid-cols-3 gap-3">
          <div className="border-4 border-ink bg-white p-2 text-ink">
            <p className="px-h text-xs">{bestScore * XP_PER_CORRECT}</p>
            <p className="text-xs">Best XP</p>
          </div>
          <div className="border-4 border-ink bg-white p-2 text-ink">
            <p className="px-h text-xs">{bestScore}/{myths.length}</p>
            <p className="text-xs">Best score</p>
          </div>
          <div className="border-4 border-ink bg-white p-2 text-ink">
            <p className="px-h text-xs">{bestStreak}</p>
            <p className="text-xs">Best streak</p>
          </div>
        </div>
      </div>

      <div className="px-card space-y-2 p-4">
        <p className="px-h text-[0.55rem] text-brand">Rewards</p>
        <p className="text-sm"><strong>Title preview:</strong> First-Timer Ready</p>
        <p className="text-sm">
          {newBonus ? (
            <>
              <strong>+{FIRST_TIMER_BONUS} demo Quest Points</strong> added. Spend them in the{" "}
              <Link href="/profile/shop" className="underline">Cavern Shop</Link>.
            </>
          ) : (
            <>
              Your {FIRST_TIMER_BONUS} bonus points are already in your balance. Replays are just for fun.
            </>
          )}
        </p>
      </div>

      <Link href="/events" className="px-btn px-btn-gold w-full">Find nearby drives</Link>
      <button type="button" className="px-btn px-btn-light w-full" onClick={onReplay}>Play again</button>
    </section>
  );
}
