"use client";

import type { Ref } from "react";
import { heroes, isUnlocked, unlockLabel, type HeroStats } from "../_lib/heroes";
import { equipHero } from "../_lib/hero-store";
import HeroSprite from "./HeroSprite";

// Native <dialog>: bottom sheet on phone, centred modal from md up. Esc closes it for free.
export default function HeroRoster({
  ref,
  stats,
  heroId,
}: {
  ref: Ref<HTMLDialogElement>;
  stats: HeroStats;
  heroId: string;
}) {
  return (
    <dialog
      ref={ref}
      aria-labelledby="hero-roster-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85vh] w-full max-w-none overflow-y-auto border-4 border-ink bg-white p-0 text-ink backdrop:bg-ink/60 md:top-0 md:m-auto md:h-fit md:max-w-2xl md:shadow-[6px_6px_0_#3a0f14]"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b-4 border-ink bg-brand p-4 text-white">
        <h2 id="hero-roster-title" className="px-h text-xs md:text-sm">Hero roster</h2>
        <form method="dialog">
          <button className="px-btn px-btn-light px-4!" aria-label="Close hero roster">X</button>
        </form>
      </div>

      <ul className="grid grid-cols-2 gap-4 p-4 pb-8 md:grid-cols-3">
        {heroes.map((hero) => {
          const unlocked = isUnlocked(hero, stats);
          const equipped = hero.id === heroId;
          return (
            <li
              key={hero.id}
              className={`flex flex-col items-center border-4 border-ink p-3 text-center ${
                equipped ? "bg-blush shadow-[4px_4px_0_#d62839]" : "bg-white shadow-[4px_4px_0_#3a0f14]"
              } ${unlocked ? "" : "grayscale"}`}
            >
              <div className={`flex size-20 items-center justify-center border-4 border-ink ${unlocked ? "bg-blush" : "bg-[#e8d6d9]"}`}>
                <HeroSprite hero={hero} size={44} silhouette={!unlocked} />
              </div>
              <h3 className="px-h mt-3 text-[0.55rem] leading-relaxed">{unlocked ? hero.name : "???"}</h3>
              <p className="mt-1 min-h-10 text-sm leading-tight text-muted">{unlocked ? hero.blurb : unlockLabel(hero)}</p>
              {unlocked ? (
                <button
                  type="button"
                  disabled={equipped}
                  onClick={() => equipHero(hero.id)}
                  className={`px-btn mt-3 w-full px-2! text-[0.55rem]! ${equipped ? "px-btn-gold" : "px-btn-brand"}`}
                >
                  {equipped ? "Equipped" : "Equip"}
                </button>
              ) : (
                <span className="px-h mt-3 flex min-h-11 w-full items-center justify-center border-4 border-dashed border-muted text-[0.5rem] text-muted">
                  Locked
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </dialog>
  );
}
