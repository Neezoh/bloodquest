"use client";

import Link from "next/link";
import { useFirstTimer } from "@/lib/first-timer/store";
import PixelIcon from "./PixelIcon";

/** Entry point shown on the home page. Prominent for first-time donors, a small link for everyone else. */
export default function FirstTimerBanner() {
  const { mode, completed } = useFirstTimer();

  if (completed) {
    return (
      <Link href="/first-timer" className="px-card flex min-h-11 items-center gap-3 p-3 [font-variant-ligatures:none]">
        <PixelIcon name="shield" scale={3} />
        <span className="px-h text-[0.55rem]">First-Timer Ready ✓</span>
        <span className="ml-auto text-sm text-muted">Replay</span>
      </Link>
    );
  }

  if (mode) {
    return (
      <section className="px-card flex items-center gap-4 border-brand p-4 [font-variant-ligatures:none]" aria-label="First-timer quest">
        <div className="px-bob">
          <PixelIcon name="drop" scale={5} />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="px-h text-[0.5rem] text-brand">New quest</p>
          <p className="px-h text-xs leading-relaxed">Your first quest</p>
          <p className="text-sm text-muted">Check you are ready, see what happens on donation day and bust the myths. Earn bonus points.</p>
          <Link href="/first-timer" className="px-btn px-btn-gold">Start</Link>
        </div>
      </section>
    );
  }

  return (
    <Link href="/first-timer" className="px-card flex min-h-11 items-center gap-3 p-3 [font-variant-ligatures:none]">
      <PixelIcon name="drop" scale={3} />
      <span className="text-sm">New to donating? Take your first quest.</span>
    </Link>
  );
}
