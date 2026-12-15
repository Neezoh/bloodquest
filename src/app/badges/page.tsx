"use client";

import PixelDrop from "@/components/PixelDrop";
import { useDonor } from "@/lib/donor";
import { badges as catalogue } from "@/lib/sample-data";

// Which badges this donor has earned, from the donations recorded on their account.
// (Squad Goals and Lifesaver need team challenges and emergency alerts, which are not live yet.)
const earnedAt: Record<string, number> = { b1: 1, b2: 3, b3: 5, b6: 2 };

export default function BadgesPage() {
  const { donations } = useDonor();
  const badges = catalogue.map((b) => ({ ...b, earned: b.id in earnedAt && donations >= earnedAt[b.id] }));
  const earned = badges.filter((b) => b.earned).length;
  const progress = badges.length === 0 ? 0 : Math.round((earned / badges.length) * 100);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="px-h text-sm md:text-lg">Badge collection</h1>
        <p className="text-muted">Every quest brings you closer to your next badge.</p>
      </header>

      <section className="px-card space-y-3 p-4" aria-label="Badge progress">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="px-h text-[0.55rem]">Your progress</h2>
          <p className="px-h text-[0.55rem] text-maroon">
            {earned} of {badges.length} unlocked
          </p>
        </div>
        <div
          className="px-bar grid-cols-6"
          role="progressbar"
          aria-label="Badges unlocked"
          aria-valuemin={0}
          aria-valuemax={badges.length}
          aria-valuenow={earned}
          aria-valuetext={`${earned} of ${badges.length} badges unlocked`}
        >
          {badges.map((badge) => (
            <span key={badge.id} data-on={badge.earned ? "" : undefined} />
          ))}
        </div>
        <p className="text-sm text-muted">{progress}% of your collection complete</p>
      </section>

      <section aria-labelledby="collection-heading" className="space-y-4">
        <h2 id="collection-heading" className="px-h text-[0.65rem]">
          All badges
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {badges.map((badge) => (
            <article key={badge.id} className="px-card flex flex-col items-center p-4 text-center">
              <span
                className={`px-h mb-3 text-[0.45rem] ${badge.earned ? "text-maroon" : "text-muted"}`}
              >
                {badge.earned ? "Unlocked" : "Locked"}
              </span>
              <div
                className={`mb-3 flex size-20 items-center justify-center border-4 border-ink ${
                  badge.earned ? "bg-gold" : "bg-blush"
                }`}
              >
                <PixelDrop size={40} dim={!badge.earned} />
              </div>
              <h3 className="px-h text-[0.55rem] leading-relaxed">{badge.name}</h3>
              <p className="mt-2 text-sm text-muted">{badge.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
