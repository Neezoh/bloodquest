"use client";

import { useEffect, useRef, useState } from "react";
import Mascot, { MASCOT_CENTER, type MascotFrame } from "@/components/Mascot";
import "./mascot.css";

const MOVE_MS = 640;
const CELEBRATE_MS = 1400;

type Phase = "idle" | "moving" | "celebrating";

/**
 * Doc stands on the phone tab bar at the active tab, facing the user.
 * When the tab changes he turns side-on and walks there with his IV stand
 * (pushing it ahead when going right, pulling it behind when going left),
 * then turns back to the user, jumps and waves.
 */
export default function TabMascot({ index, count }: { index: number; count: number }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [goingLeft, setGoingLeft] = useState(false);
  const [tick, setTick] = useState(0);
  const prev = useRef(index);

  useEffect(() => {
    if (prev.current === index) return;
    setGoingLeft(index < prev.current);
    prev.current = index;
    setPhase("moving");
    const t1 = setTimeout(() => setPhase("celebrating"), MOVE_MS);
    const t2 = setTimeout(() => setPhase("idle"), MOVE_MS + CELEBRATE_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [index]);

  // Frame ticker: walk cycle while moving, hand up/down while waving.
  useEffect(() => {
    if (phase === "idle") return;
    const id = setInterval(() => setTick((n) => n + 1), phase === "moving" ? 130 : 170);
    return () => clearInterval(id);
  }, [phase]);

  const step = tick % 2 ? 2 : 1;
  const frame: MascotFrame =
    phase === "moving" ? (`${goingLeft ? "pull" : "push"}${step}` as MascotFrame)
    : phase === "celebrating" ? (`wave${step}` as MascotFrame)
    : "idle";

  const left = `${((index * 2 + 1) / (count * 2)) * 100}%`;
  const centre = `${MASCOT_CENTER * 100}%`;

  return (
    <div
      className="pointer-events-none absolute bottom-full -mb-1 transition-[left] duration-[640ms] ease-in-out motion-reduce:transition-none"
      style={{ left, transform: `translateX(-${centre})` }}
      aria-hidden
    >
      <div className={phase === "moving" ? "mascot-hop" : phase === "celebrating" ? "mascot-jump" : ""}>
        <div
          style={{
            transform: phase === "moving" && goingLeft ? "scaleX(-1)" : undefined,
            transformOrigin: `${centre} 50%`,
          }}
        >
          <Mascot frame={frame} scale={2} />
        </div>
      </div>
    </div>
  );
}
