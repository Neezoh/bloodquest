"use client";

import { resetFirstTimer, setFirstTimerMode, useFirstTimer } from "@/lib/first-timer/store";

/** Presentation helpers, clearly labelled so nobody mistakes them for part of the quest. */
export default function DemoBar({ onRestart }: { onRestart: () => void }) {
  const { mode } = useFirstTimer();
  return (
    <aside className="border-4 border-dashed border-ink bg-white p-3" aria-label="Demo controls">
      <p className="px-h text-[0.5rem] text-muted">Demo controls (for presentations)</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-6 accent-[#d62839]" checked={mode} onChange={(e) => setFirstTimerMode(e.target.checked)} />
          First-time donor mode
        </label>
        <button type="button" className="px-btn px-btn-light" onClick={onRestart}>Restart</button>
        <button
          type="button"
          className="px-btn px-btn-light"
          onClick={() => {
            resetFirstTimer();
            onRestart();
          }}
        >
          Reset demo
        </button>
      </div>
    </aside>
  );
}
