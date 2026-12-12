"use client";

import { useState } from "react";
import { finishMythBuster, finishWalkthrough, getFirstTimer, recordEligibility, stageDone, useFirstTimer, type StageResult } from "@/lib/first-timer/store";
import type { Outcome } from "@/lib/first-timer/eligibility";
import Complete from "./Complete";
import DemoBar from "./DemoBar";
import EligibilityCheck from "./EligibilityCheck";
import MythFact from "./MythFact";
import Walkthrough from "./Walkthrough";

type Tab = "check" | "walk" | "game" | "reward";
const STAGES: { id: Exclude<Tab, "reward">; label: string }[] = [
  { id: "check", label: "1 Check" },
  { id: "walk", label: "2 Walk" },
  { id: "game", label: "3 Myths" },
];

export default function FirstTimerQuest() {
  const state = useFirstTimer();
  const done = stageDone(state);
  const [tab, setTab] = useState<Tab>("check");
  const [newBonus, setNewBonus] = useState(false);
  // Changing the key remounts the stages so Restart starts them fresh.
  const [run, setRun] = useState(0);

  const tabs = state.completed ? [...STAGES, { id: "reward" as const, label: "★ Reward" }] : STAGES;

  function after(r: StageResult) {
    if (r.newBonus) setNewBonus(true);
  }

  /** Move on from a finished stage: the reward when everything is done, else the next stage still to do. */
  function goNext(from: Exclude<Tab, "reward">) {
    const d = stageDone(getFirstTimer());
    if (d.check && d.walk && d.game) return setTab("reward");
    const order = STAGES.map((s) => s.id);
    const i = order.indexOf(from);
    const rotated = [...order.slice(i + 1), ...order.slice(0, i)];
    setTab(rotated.find((id) => !d[id]) ?? from);
  }

  function restart() {
    setTab("check");
    setNewBonus(false);
    setRun((n) => n + 1);
  }

  const hide = (id: Tab) => (tab === id ? undefined : true);

  return (
    <div className="mx-auto max-w-2xl space-y-6 [font-variant-ligatures:none]">
      <header>
        <p className="px-h text-[0.55rem] text-brand">New donor guide</p>
        <h1 className="px-h mt-2 text-sm md:text-lg">Your first quest</h1>
        <p className="mt-2 text-muted">Check you are ready, see what happens on donation day, then bust the myths. Play in order or jump around.</p>
      </header>

      <div role="tablist" aria-label="Quest stages" className={`grid gap-2 ${tabs.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
        {tabs.map((t) => {
          const isDone = t.id === "reward" ? state.completed : done[t.id];
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`px-h min-h-11 border-4 border-ink px-1 text-[0.5rem] sm:text-[0.6rem] ${tab === t.id ? "bg-brand text-white shadow-[3px_3px_0_#3a0f14]" : "bg-white text-ink"}`}
            >
              {isDone && t.id !== "reward" ? "✓ " : ""}
              {t.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id="panel-check" aria-labelledby="tab-check" hidden={hide("check")}>
        <EligibilityCheck key={run} onChecked={(o: Outcome) => after(recordEligibility(o))} onWalk={() => setTab("walk")} />
      </div>
      <div role="tabpanel" id="panel-walk" aria-labelledby="tab-walk" hidden={hide("walk")}>
        <Walkthrough
          key={run}
          onDone={() => {
            after(finishWalkthrough());
            goNext("walk");
          }}
        />
      </div>
      <div role="tabpanel" id="panel-game" aria-labelledby="tab-game" hidden={hide("game")}>
        <MythFact key={run} onFinish={(score, streak) => after(finishMythBuster(score, streak))} onContinue={() => goNext("game")} />
      </div>
      {state.completed && (
        <div role="tabpanel" id="panel-reward" aria-labelledby="tab-reward" hidden={hide("reward")}>
          <Complete newBonus={newBonus} onReplay={restart} />
        </div>
      )}

      <DemoBar onRestart={restart} />
    </div>
  );
}
