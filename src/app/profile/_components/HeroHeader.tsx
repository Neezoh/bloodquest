"use client";

import Link from "next/link";
import { useRef } from "react";
import { findHero, type HeroStats } from "../_lib/heroes";
import { useHero } from "../_lib/hero-store";
import { DEFAULT_FRAME, DEFAULT_THEME, findItem, type Cosmetic } from "../_lib/shop";
import HeroRoster from "./HeroRoster";
import HeroSprite from "./HeroSprite";

function cosmetic(id: string | undefined) {
  const item = id ? findItem(id) : undefined;
  return item?.category === "upgrade" ? (item as Cosmetic) : undefined;
}

export default function HeroHeader({ name, stats }: { name: string; stats: HeroStats }) {
  const { state, spendable } = useHero();
  const rosterRef = useRef<HTMLDialogElement>(null);
  const hero = findHero(state.heroId);
  const frame = cosmetic(state.equipped.frame)?.frameClass ?? DEFAULT_FRAME;
  const title = cosmetic(state.equipped.title)?.title;
  const theme = cosmetic(state.equipped.theme)?.theme ?? DEFAULT_THEME;
  const openRoster = () => rosterRef.current?.showModal();

  return (
    <>
      <div className="px-card flex flex-col gap-5 p-5 md:flex-row md:items-center" style={{ background: theme.bg, color: theme.text }}>
        <div className="flex flex-1 items-center gap-5">
          <button
            type="button"
            onClick={openRoster}
            aria-label={`Hero: ${hero.name}. Change hero`}
            className={`flex size-20 shrink-0 items-center justify-center border-4 ${frame}`}
          >
            <HeroSprite hero={hero} size={44} />
          </button>
          <div className="min-w-0">
            <h1 className="px-h text-xs break-words md:text-base">{name}</h1>
            <p className="px-h mt-2 text-[0.6rem]" style={{ color: theme.accent }}>LVL {stats.level} donor</p>
            {title && <p className="px-h mt-1 text-[0.5rem] opacity-80">&laquo; {title} &raquo;</p>}
            <p className="mt-1 text-sm opacity-80">{hero.name}</p>
          </div>
        </div>

        <div className="grid gap-3 md:w-56">
          <button type="button" onClick={openRoster} className="px-btn px-btn-light">
            Change hero
          </button>
          <Link href="/profile/shop" className="px-btn px-btn-gold flex-col gap-1 py-1!">
            <span>Cavern shop</span>
            <span className="text-[0.55rem]">{spendable} pts</span>
          </Link>
        </div>
      </div>

      <HeroRoster ref={rosterRef} stats={stats} heroId={state.heroId} />
    </>
  );
}
