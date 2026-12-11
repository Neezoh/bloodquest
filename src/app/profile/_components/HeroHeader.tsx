"use client";

import Link from "next/link";
import { useRef } from "react";
import { findHero, type HeroStats } from "../_lib/heroes";
import { useHero } from "../_lib/hero-store";
import { DEFAULT_HABITAT_TEXT, HABITAT_TEXT } from "../_lib/cosmetics";
import Habitat from "./Habitat";
import HeroAvatar from "./HeroAvatar";
import HeroRoster from "./HeroRoster";

export default function HeroHeader({ name, stats }: { name: string; stats: HeroStats }) {
  const { state, spendable } = useHero();
  const rosterRef = useRef<HTMLDialogElement>(null);
  const hero = findHero(state.heroId);
  const { gear, aura, habitat } = state.equipped;
  const colours = (habitat && HABITAT_TEXT[habitat]) || DEFAULT_HABITAT_TEXT;
  const openRoster = () => rosterRef.current?.showModal();

  return (
    <>
      <div
        className="px-card relative overflow-hidden"
        style={{ color: colours.text, textShadow: colours.shadow }}
      >
        <Habitat id={habitat} />
        <div className={`relative flex flex-col gap-5 p-5 md:flex-row md:items-center ${habitat === "habitat-sunrise" ? "pb-9" : ""}`}>
          <div className="flex flex-1 items-center gap-5">
            <button
              type="button"
              onClick={openRoster}
              aria-label={`Hero: ${hero.name}. Change hero`}
              className="shrink-0 p-2"
            >
              <HeroAvatar hero={hero} gear={gear} aura={aura} />
            </button>
            <div className="min-w-0">
              <h1 className="px-h text-xs break-words md:text-base">{name}</h1>
              <p className="px-h mt-2 text-[0.6rem]" style={{ color: colours.accent }}>LVL {stats.level} donor</p>
              <p className="mt-1 text-sm opacity-90">{hero.name}</p>
            </div>
          </div>

          <div className="grid gap-3 md:w-56" style={{ textShadow: "none" }}>
            <button type="button" onClick={openRoster} className="px-btn px-btn-light">
              Change hero
            </button>
            <Link href="/profile/shop" className="px-btn px-btn-gold flex-col gap-1 py-1!">
              <span>Cavern shop</span>
              <span className="text-[0.55rem]">{spendable} pts</span>
            </Link>
          </div>
        </div>
      </div>

      <HeroRoster ref={rosterRef} stats={stats} heroId={state.heroId} />
    </>
  );
}
