"use client";

import { useState } from "react";
import { finishQuest, useFirstTimer } from "@/lib/first-timer/store";
import Complete, { type Result } from "./Complete";
import DemoBar from "./DemoBar";
import MythFact from "./MythFact";
import Walkthrough from "./Walkthrough";

type Phase = "walk" | "game" | "done";

export default function FirstTimerQuest() {
  const state = useFirstTimer();
  const [phase, setPhase] = useState<Phase>("walk");
  const [result, setResult] = useState<Result | null>(null);
  // Changing the key remounts a phase so Replay and Restart start it fresh.
  const [run, setRun] = useState(0);

  function restart() {
    setPhase("walk");
    setResult(null);
    setRun((n) => n + 1);
  }

  function onFinish(score: number, bestStreak: number) {
    const newBonus = !state.bonusClaimed;
    finishQuest(score, bestStreak);
    setResult({ score, bestStreak, newBonus });
    setPhase("done");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 [font-variant-ligatures:none]">
      <header>
        <p className="px-h text-[0.55rem] text-brand">New donor guide</p>
        <h1 className="px-h mt-2 text-sm md:text-lg">Your first quest</h1>
        <p className="mt-2 text-muted">See what happens on donation day, then bust the myths.</p>
      </header>

      {phase === "walk" && <Walkthrough key={run} onDone={() => setPhase("game")} />}
      {phase === "game" && <MythFact key={run} onFinish={onFinish} />}
      {phase === "done" && result && <Complete result={result} onReplay={restart} />}

      <DemoBar onRestart={restart} />
    </div>
  );
}
