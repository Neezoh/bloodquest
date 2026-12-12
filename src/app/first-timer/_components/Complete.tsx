"use client";

import Link from "next/link";
import { useState } from "react";
import { eligibilityChecks, myths } from "@/lib/first-timer/content";
import { FIRST_TIMER_BONUS } from "@/lib/first-timer/store";
import PixelIcon from "./PixelIcon";
import { XP_PER_CORRECT } from "./MythFact";

export type Result = { score: number; bestStreak: number; newBonus: boolean };

export default function Complete({ result, onReplay }: { result: Result; onReplay: () => void }) {
  const [showCheck, setShowCheck] = useState(false);
  const [ticked, setTicked] = useState<boolean[]>(() => eligibilityChecks.map(() => false));
  const allTicked = ticked.every(Boolean);
  const perfect = result.score === myths.length;

  return (
    <section className="space-y-5" aria-label="Quest complete">
      <div className="px-card-brand space-y-4 p-6 text-center">
        <div className="flex justify-center">
          <div className="px-bob">
            <PixelIcon name="shield" scale={8} />
          </div>
        </div>
        <p className="px-h text-[0.55rem] opacity-90">Quest complete</p>
        <h1 className="px-h text-sm leading-relaxed md:text-lg">First-Timer Ready!</h1>
        <p className="text-sm">
          {perfect ? "Perfect score! You busted every myth." : `You busted ${result.score} of ${myths.length} myths. You know what to expect now.`}
        </p>
        <div className="grid grid-cols-3 gap-3">
          <div className="border-4 border-ink bg-white p-2 text-ink">
            <p className="px-h text-xs">{result.score * XP_PER_CORRECT}</p>
            <p className="text-xs">XP</p>
          </div>
          <div className="border-4 border-ink bg-white p-2 text-ink">
            <p className="px-h text-xs">{result.score}/{myths.length}</p>
            <p className="text-xs">Score</p>
          </div>
          <div className="border-4 border-ink bg-white p-2 text-ink">
            <p className="px-h text-xs">{result.bestStreak}</p>
            <p className="text-xs">Best streak</p>
          </div>
        </div>
      </div>

      <div className="px-card space-y-2 p-4">
        <p className="px-h text-[0.55rem] text-brand">Rewards</p>
        <p className="text-sm">
          <strong>Title preview:</strong> First-Timer Ready
        </p>
        <p className="text-sm">
          {result.newBonus ? (
            <>
              <strong>+{FIRST_TIMER_BONUS} demo Quest Points</strong> added. Spend them in the{" "}
              <Link href="/profile/shop" className="underline">Cavern Shop</Link>.
            </>
          ) : (
            "Bonus points already claimed. Replays are just for fun."
          )}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Link href="/events" className="px-btn px-btn-gold">Browse nearby drives</Link>
        <button type="button" className="px-btn px-btn-light" onClick={() => setShowCheck(!showCheck)} aria-expanded={showCheck}>
          Check eligibility
        </button>
      </div>

      {showCheck && (
        <fieldset className="px-card space-y-3 p-4">
          <legend className="sr-only">Quick eligibility self-check</legend>
          <p className="px-h text-[0.55rem] text-brand">Quick self-check</p>
          {eligibilityChecks.map((label, n) => (
            <label key={label} className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                className="size-6 shrink-0 accent-[#d62839]"
                checked={ticked[n]}
                onChange={() => setTicked(ticked.map((t, m) => (m === n ? !t : t)))}
              />
              <span>{label}</span>
            </label>
          ))}
          <p className="border-4 border-ink bg-blush p-3 text-sm" aria-live="polite">
            {allTicked
              ? "Looking good! You are ready to join a drive. Staff confirm everything on the day."
              : "Not sure about one? No problem. Ask the staff at any drive, they will help you decide."}
          </p>
        </fieldset>
      )}

      <button type="button" className="px-btn px-btn-light w-full" onClick={onReplay}>
        Play again
      </button>
    </section>
  );
}
