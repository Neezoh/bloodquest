"use client";

import { useEffect } from "react";
import { playSound, setMuted, useMuted } from "@/lib/sound";

// One listener for the whole app: any tap on a button or link plays a small blip.
// Add data-sfx="none" to an element that plays its own sound instead.
export default function SoundEffects() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("button, a[href], [role=button]");
      if (!el || el.dataset.sfx === "none") return;
      if (el instanceof HTMLButtonElement && el.disabled) return;
      playSound("tap");
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}

export function SoundToggle({ className = "" }: { className?: string }) {
  const muted = useMuted();
  return (
    <button
      type="button"
      data-sfx="none"
      aria-pressed={!muted}
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
      title={muted ? "Sound off" : "Sound on"}
      onClick={() => {
        setMuted(!muted);
        if (muted) playSound("tap");
      }}
      className={`flex min-h-11 min-w-11 items-center justify-center border-4 border-ink bg-white text-ink ${className}`}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden>
        <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor" />
        {muted ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" />}
      </svg>
    </button>
  );
}
