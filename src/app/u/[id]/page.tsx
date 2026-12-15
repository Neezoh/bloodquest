"use client";

// Another player's profile card: hero, name, level, donations and badges. Signed-in members only.
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { PublicProfile } from "@/lib/supabase/database.types";
import { badgesFor } from "@/lib/badges";
import { levelFor } from "@/lib/donor";
import PixelDrop from "@/components/PixelDrop";
import HeroAvatar from "@/app/profile/_components/HeroAvatar";
import { findHero } from "@/app/profile/_lib/heroes";

type State = { status: "loading" } | { status: "ready"; profile: PublicProfile } | { status: "unavailable" };

export default function PlayerPage() {
  const { id } = useParams<{ id: string }>();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let active = true;
    createClient()
      .rpc("public_profile", { p_profile_id: id })
      .then(({ data, error }) => {
        if (!active) return;
        setState(error || !data ? { status: "unavailable" } : { status: "ready", profile: data });
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (state.status === "loading") return <div className="px-card p-5 text-muted" role="status">Loading profile…</div>;
  if (state.status === "unavailable")
    return (
      <div className="px-card space-y-3 p-5">
        <h1 className="px-h text-xs">Profile not available</h1>
        <p className="text-muted">This player keeps their profile private, or you need to log in to see profiles.</p>
        <Link href="/" className="px-btn px-btn-brand">Back home</Link>
      </div>
    );

  const p = state.profile;
  const hero = findHero(p.hero_id);
  const badges = badgesFor(p.donations);
  const earned = badges.filter((b) => b.earned);
  return (
    <div className="space-y-5">
      <section className="px-card flex flex-col items-center gap-4 p-6 text-center">
        <HeroAvatar hero={hero} gear={p.equipped.gear} aura={p.equipped.aura} />
        <div>
          <h1 className="px-h text-sm break-words md:text-base">{p.nickname}</h1>
          <p className="px-h mt-2 text-[0.6rem] text-brand">LVL {levelFor(p.donations)} donor</p>
          <p className="mt-1 text-sm text-muted">{hero.name}</p>
        </div>
        <p className="px-h text-[0.55rem]">{p.donations} {p.donations === 1 ? "donation" : "donations"}</p>
      </section>

      <section className="px-card space-y-3 p-4" aria-labelledby="badges-title">
        <h2 id="badges-title" className="px-h text-[0.6rem]">Badges ({earned.length} of {badges.length})</h2>
        {earned.length === 0 ? (
          <p className="text-muted">No badges yet. Every quest brings the next one closer.</p>
        ) : (
          <ul className="flex flex-wrap gap-3">
            {earned.map((b) => (
              <li key={b.id} className="flex items-center gap-2 border-4 border-ink bg-gold px-3 py-2" title={b.description}>
                <PixelDrop size={20} />
                <span className="px-h text-[0.5rem]">{b.name}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <Link href="/" className="px-btn px-btn-light">Back home</Link>
    </div>
  );
}
