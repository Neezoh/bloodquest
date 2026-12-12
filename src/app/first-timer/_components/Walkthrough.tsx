"use client";

import { useState } from "react";
import { GENERAL_NOTE, steps } from "@/lib/first-timer/content";
import PixelIcon from "./PixelIcon";

export default function Walkthrough({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const step = steps[i];
  const last = i === steps.length - 1;

  return (
    <section className="space-y-5" aria-label="Donation day walkthrough">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="px-h text-[0.55rem] text-brand">Part 1: Donation day</p>
          <p className="px-h text-[0.55rem]">
            Step {i + 1}/{steps.length}
          </p>
        </div>
        <div
          className="px-bar"
          style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}
          role="progressbar"
          aria-label="Walkthrough progress"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={i + 1}
        >
          {steps.map((s, n) => (
            <span key={s.id} data-on={n <= i || undefined} />
          ))}
        </div>
      </div>

      <article key={step.id} className="px-card space-y-4 p-5 md:p-8" aria-live="polite">
        <div className="flex items-center gap-4">
          <div className="flex size-24 shrink-0 items-center justify-center border-4 border-ink bg-blush">
            <PixelIcon name={step.icon} scale={6} className="px-bob" />
          </div>
          <div>
            <p className="px-h text-[0.5rem] text-muted">Step {i + 1} · {step.time}</p>
            <h2 className="px-h mt-1 text-xs leading-relaxed md:text-sm">{step.title}</h2>
          </div>
        </div>
        <p>{step.what}</p>
        <p className="border-4 border-ink bg-blush p-3 text-sm">
          <span className="px-h mr-2 text-[0.5rem] text-brand">Don&apos;t worry</span>
          {step.reassure}
        </p>
      </article>

      <div className="flex items-center justify-between gap-3">
        <button type="button" className="px-btn px-btn-light" onClick={() => setI(i - 1)} disabled={i === 0} style={i === 0 ? { opacity: 0.4 } : undefined}>
          Back
        </button>
        <button type="button" className="px-btn px-btn-brand" onClick={() => (last ? onDone() : setI(i + 1))}>
          {last ? "Play Myth vs Fact" : "Next"}
        </button>
      </div>
      <p className="text-center text-xs text-muted">{GENERAL_NOTE}</p>
    </section>
  );
}
