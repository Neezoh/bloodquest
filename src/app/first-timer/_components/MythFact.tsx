"use client";

import { useState } from "react";
import { GENERAL_NOTE, myths } from "@/lib/first-timer/content";
import { playSound } from "@/lib/sound";
import PixelIcon from "./PixelIcon";

export const XP_PER_CORRECT = 10;

export default function MythFact({ onFinish, onContinue }: { onFinish: (score: number, bestStreak: number) => void; onContinue: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null); // true = player chose FACT
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const card = myths[i];
  const answered = picked !== null;
  const correct = answered && picked === card.isFact;
  const last = i === myths.length - 1;

  function pick(choice: boolean) {
    if (answered) return;
    setPicked(choice);
    playSound(choice === card.isFact ? "correct" : "wrong");
    if (choice === card.isFact) {
      const s = streak + 1;
      setScore(score + 1);
      setStreak(s);
      setBestStreak(Math.max(bestStreak, s));
    } else {
      setStreak(0);
    }
  }

  function next() {
    if (last) {
      playSound("success");
      onFinish(score, bestStreak);
      setFinished(true);
      return;
    }
    setI(i + 1);
    setPicked(null);
  }

  function again() {
    setI(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
  }

  const choiceStyle = (choice: boolean) =>
    answered && card.isFact === choice ? { outline: "4px solid #3a0f14", outlineOffset: "3px" } : answered ? { opacity: 0.45 } : undefined;

  if (finished) {
    return (
      <section className="space-y-5" aria-label="Myth Buster result">
        <div className="px-card space-y-3 p-5 text-center md:p-8" aria-live="polite">
          <div className="flex justify-center px-bob">
            <PixelIcon name="shield" scale={8} />
          </div>
          <h2 className="px-h text-sm leading-relaxed md:text-base">Myth Buster complete!</h2>
          <p>{score === myths.length ? "Perfect score! You busted every myth." : `You got ${score} of ${myths.length} right. Now you know the real facts.`}</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="border-4 border-ink p-2"><p className="px-h text-xs">{score * XP_PER_CORRECT}</p><p className="text-xs text-muted">XP</p></div>
            <div className="border-4 border-ink p-2"><p className="px-h text-xs">{score}/{myths.length}</p><p className="text-xs text-muted">Score</p></div>
            <div className="border-4 border-ink p-2"><p className="px-h text-xs">{bestStreak}</p><p className="text-xs text-muted">Best streak</p></div>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <button type="button" className="px-btn px-btn-light" onClick={again}>Play again</button>
          <button type="button" className="px-btn px-btn-brand" onClick={onContinue}>Continue</button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5" aria-label="Myth versus fact game">
      <div className="flex items-center justify-between gap-2">
        <p className="px-h text-[0.55rem] text-brand">Stage 3: Myth Buster</p>
        <p className="px-h text-[0.55rem]">
          {i + 1}/{myths.length}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="px-card p-2">
          <p className="px-h text-xs">{score * XP_PER_CORRECT}</p>
          <p className="text-xs text-muted">XP</p>
        </div>
        <div className="px-card p-2">
          <p className="px-h text-xs">{score}/{myths.length}</p>
          <p className="text-xs text-muted">Busted</p>
        </div>
        <div className="px-card p-2">
          <p className="px-h text-xs">{streak}</p>
          <p className="text-xs text-muted">Streak</p>
        </div>
      </div>

      <article key={card.id} className="px-card space-y-4 p-5 md:p-8">
        <p className="px-h text-[0.5rem] text-muted">Is this a myth or a fact?</p>
        <p className="text-lg leading-snug md:text-xl">&ldquo;{card.claim}&rdquo;</p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="px-btn px-btn-brand" disabled={answered} data-sfx="none" onClick={() => pick(false)} style={choiceStyle(false)}>
            Myth
          </button>
          <button type="button" className="px-btn px-btn-gold" disabled={answered} data-sfx="none" onClick={() => pick(true)} style={choiceStyle(true)}>
            Fact
          </button>
        </div>

        <div aria-live="polite">
          {answered && (
            <div className="flex items-start gap-4 border-4 border-ink bg-blush p-3">
              <div className={correct ? "px-bob" : undefined}>
                <PixelIcon name={correct ? "shield" : "heart"} scale={5} />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="px-h text-[0.55rem] text-brand">
                  {correct ? (card.isFact ? "Fact confirmed!" : "Myth busted!") : "Nice try!"}
                  {correct && <span className="ml-2 text-maroon">+{XP_PER_CORRECT} XP</span>}
                </p>
                <p className="text-sm">{card.explain}</p>
              </div>
            </div>
          )}
        </div>
      </article>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">{GENERAL_NOTE}</p>
        <button type="button" className="px-btn px-btn-brand shrink-0" onClick={next} disabled={!answered} style={!answered ? { opacity: 0.4 } : undefined}>
          {last ? "See result" : "Next card"}
        </button>
      </div>
    </section>
  );
}
