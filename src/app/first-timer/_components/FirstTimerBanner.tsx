"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useFirstTimer } from "@/lib/first-timer/store";
import PixelIcon from "./PixelIcon";

const HREF = "/first-timer";

/**
 * Tapping the call to action grows a red panel from the banner to fill the screen, then opens the quest.
 * Skipped (straight navigation) when the visitor has asked their device to reduce motion.
 */
function useLaunch() {
  const router = useRouter();
  const pathname = usePathname();
  const [from, setFrom] = useState<DOMRect | null>(null);
  const [open, setOpen] = useState(false);
  const [launchedFrom, setLaunchedFrom] = useState(pathname);
  // Once the visitor has moved to another page, drop the panel so it can't be stuck over the screen when they come back.
  if (from && pathname !== launchedFrom) {
    setFrom(null);
    setOpen(false);
  }

  function launch(event: React.MouseEvent, element: HTMLElement | null) {
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // let the link navigate
    event.preventDefault();
    if (from) return;
    setLaunchedFrom(pathname);
    setFrom(element.getBoundingClientRect());
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
    window.setTimeout(() => router.push(HREF), 450);
  }

  const overlay = from && (
    <div
      aria-hidden
      className="fixed z-[60] flex items-center justify-center overflow-hidden border-4 border-ink bg-brand"
      style={{
        top: open ? 0 : from.top,
        left: open ? 0 : from.left,
        width: open ? "100vw" : from.width,
        height: open ? "100vh" : from.height,
        transition: "all 420ms cubic-bezier(0.2, 0.8, 0.2, 1)",
      }}
    >
      <p className="px-h text-center text-sm leading-relaxed text-white transition-opacity duration-300" style={{ opacity: open ? 1 : 0 }}>
        Your first quest
      </p>
    </div>
  );
  return { launch, overlay };
}

/** Entry point shown on the home page. Prominent for first-time donors, a small link for everyone else. */
export default function FirstTimerBanner() {
  const { mode, completed } = useFirstTimer();
  const { launch, overlay } = useLaunch();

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
      <>
      <section className="px-card px-attention flex items-center gap-4 p-4 [font-variant-ligatures:none]" aria-label="First-timer quest">
        <div className="px-bob">
          <PixelIcon name="drop" scale={5} />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="px-h text-[0.5rem] text-brand">New quest</p>
          <p className="px-h text-xs leading-relaxed">Your first quest</p>
          <p className="text-sm text-muted">Check you are ready, see what happens on donation day and bust the myths. Earn bonus points.</p>
          <Link href={HREF} className="px-btn px-btn-gold" onClick={(e) => launch(e, e.currentTarget.closest("section"))}>
            Start
          </Link>
        </div>
      </section>
      {overlay}
      </>
    );
  }

  return (
    <>
      <Link
        href={HREF}
        onClick={(e) => launch(e, e.currentTarget)}
        className="px-card px-attention flex min-h-14 items-center gap-3 p-4 [font-variant-ligatures:none]"
      >
        <PixelIcon name="drop" scale={4} />
        <span className="flex-1">
          <span className="px-h block text-[0.5rem] text-brand">New quest</span>
          <span className="mt-1 block">New to donating? Take your first quest.</span>
        </span>
        <span className="px-h shrink-0 border-4 border-ink bg-gold px-3 py-2 text-[0.5rem]" aria-hidden>
          Go
        </span>
      </Link>
      {overlay}
    </>
  );
}
