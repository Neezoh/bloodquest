"use client";

// 8-bit sound effects made with the Web Audio API: no audio files to download.
// Browsers keep audio locked until the first tap, so nothing plays before then.
// The mute choice is remembered on this device only.
import { useSyncExternalStore } from "react";

export type Sfx = "tap" | "correct" | "wrong" | "success" | "levelup";

const KEY = "bq-sound-muted";
const listeners = new Set<() => void>();
let ctx: AudioContext | null = null;

export function isMuted() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean) {
  try {
    localStorage.setItem(KEY, muted ? "1" : "0");
  } catch {}
  listeners.forEach((l) => l());
}

export function useMuted() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    isMuted,
    () => false,
  );
}

type Note = { f: number; at: number; dur: number; type?: OscillatorType; vol?: number; to?: number };

const SOUNDS: Record<Sfx, Note[]> = {
  tap: [{ f: 880, at: 0, dur: 0.05, vol: 0.12 }],
  correct: [
    { f: 660, at: 0, dur: 0.09 },
    { f: 990, at: 0.09, dur: 0.16 },
  ],
  wrong: [{ f: 220, at: 0, dur: 0.28, type: "sawtooth", vol: 0.14, to: 110 }],
  success: [
    { f: 523, at: 0, dur: 0.1 },
    { f: 659, at: 0.1, dur: 0.1 },
    { f: 784, at: 0.2, dur: 0.2 },
  ],
  levelup: [
    { f: 523, at: 0, dur: 0.1 },
    { f: 659, at: 0.1, dur: 0.1 },
    { f: 784, at: 0.2, dur: 0.1 },
    { f: 1047, at: 0.3, dur: 0.3 },
  ],
};

export function playSound(name: Sfx) {
  if (typeof window === "undefined" || isMuted()) return;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === "suspended") void ctx.resume();
    const t0 = ctx.currentTime;
    for (const n of SOUNDS[name]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.type ?? "square";
      osc.frequency.setValueAtTime(n.f, t0 + n.at);
      if (n.to) osc.frequency.linearRampToValueAtTime(n.to, t0 + n.at + n.dur);
      const vol = n.vol ?? 0.1;
      gain.gain.setValueAtTime(vol, t0 + n.at);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.at + n.dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0 + n.at);
      osc.stop(t0 + n.at + n.dur + 0.02);
    }
  } catch {
    // Sound is a nicety: never let it break the app.
  }
}
