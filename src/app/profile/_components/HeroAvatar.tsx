import type { CSSProperties } from "react";
import type { Hero } from "../_lib/heroes";
import { CAPE, FAMILIAR, SHIELD, STAR } from "../_lib/cosmetics";
import Pixels, { PixelRects } from "./Pixels";
import "./hero-fx.css";

// Scene is 20x16 sprite pixels. The hero is 12x14; it moves left when the familiar needs room.
const W = 20;
const H = 16;

function Sparkles({ s }: { s: number }) {
  const off = -s * 2;
  const spots: CSSProperties[] = [
    { top: off, left: off, animationDelay: "0s" },
    { top: off, right: off * 1.25, animationDelay: "0.4s" },
    { bottom: off, left: off * 0.75, animationDelay: "0.8s" },
    { top: "45%", right: off * 1.5, animationDelay: "1.2s" },
  ];
  return (
    <>
      {spots.map((style, i) => (
        <Pixels key={i} grid={STAR} scale={Math.max(1, s * 0.75)} className="absolute z-10 hero-fx-twinkle" style={style} />
      ))}
    </>
  );
}

function Embers({ s }: { s: number }) {
  const colours = ["#d62839", "#f5c542", "#ff7a3a"];
  const embers = [
    { left: -s * 2, bottom: s * 2, delay: 0 },
    { left: -s * 1, bottom: s * 8, delay: 0.8 },
    { left: s * 4, bottom: -s, delay: 1.6 },
    { right: -s * 2, bottom: s * 3, delay: 0.4 },
    { right: -s * 1, bottom: s * 9, delay: 1.2 },
    { right: s * 5, bottom: -s, delay: 2.0 },
  ];
  return (
    <>
      {embers.map(({ delay, ...pos }, i) => (
        <span
          key={i}
          className="absolute z-10 hero-fx-ember"
          style={{ ...pos, width: s, height: s, background: colours[i % 3], animationDelay: `${delay}s`, ["--rise" as string]: `${s * 12}px` } as CSSProperties}
        />
      ))}
    </>
  );
}

/** Hero inside its avatar box, with equipped gear and aura. `scale` = screen pixels per sprite pixel. */
export default function HeroAvatar({ hero, gear, aura, scale = 4 }: { hero: Hero; gear?: string; aura?: string; scale?: number }) {
  const familiar = gear === "gear-familiar";
  const hx = familiar ? 1 : 4;
  return (
    <span className="relative inline-flex shrink-0" aria-hidden>
      <span
        className={`flex items-center justify-center border-4 border-ink bg-blush shadow-[4px_4px_0_#3a0f14] ${aura === "aura-pulse" ? "hero-fx-pulse" : ""}`}
      >
        <svg viewBox={`0 0 ${W} ${H}`} width={W * scale} height={H * scale} className="crisp">
          {gear === "gear-cape" && <PixelRects grid={CAPE} x={hx - 2} y={6} />}
          <PixelRects grid={hero.grid} x={hx} y={1} />
          {familiar && (
            <g className="hero-fx-bob">
              <PixelRects grid={FAMILIAR} x={13} y={8} />
            </g>
          )}
        </svg>
      </span>
      {gear === "gear-shield" && (
        <Pixels grid={SHIELD} scale={Math.max(2, scale * 0.75)} className="absolute z-10" style={{ right: -scale * 2, bottom: -scale * 2 }} />
      )}
      {aura === "aura-sparkles" && <Sparkles s={scale} />}
      {aura === "aura-embers" && <Embers s={scale} />}
    </span>
  );
}
