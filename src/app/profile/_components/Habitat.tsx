import { useId } from "react";
import { CRYSTAL, MOON, SUN } from "../_lib/cosmetics";
import Pixels from "./Pixels";

// Pixel-art scene behind the hero card. Patterns use real screen pixels (no stretching),
// so the art stays crisp at any card size. `compact` halves everything for shop previews.

function Bands({ colours }: { colours: string[] }) {
  const h = 100 / colours.length;
  return (
    <svg className="absolute inset-0 size-full" aria-hidden>
      {colours.map((c, i) => (
        <rect key={c} x="0" y={`${i * h}%`} width="100%" height={`${h + 0.5}%`} fill={c} />
      ))}
    </svg>
  );
}

function Pattern({ id, w, h, children, className = "absolute inset-0 size-full" }: { id: string; w: number; h: number; children: React.ReactNode; className?: string }) {
  return (
    <svg className={`crisp ${className}`} aria-hidden>
      <defs>
        <pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse">
          {children}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

function Midnight({ uid, p }: { uid: string; p: number }) {
  const star = (x: number, y: number, c: string) => <rect x={x * p} y={y * p} width={p} height={p} fill={c} />;
  return (
    <>
      <Bands colours={["#140716", "#1d0a1f", "#2a0f26", "#3a1430"]} />
      <Pattern id={`${uid}-stars`} w={24 * p} h={18 * p}>
        {star(2, 2, "#fbe9eb")}
        {star(10, 7, "#f5c542")}
        {star(18, 3, "#fbe9eb")}
        {star(5, 12, "#fbe9eb")}
        {star(15, 14, "#c9b3b6")}
        {/* a plus-shaped star */}
        {star(21, 10, "#fbe9eb")}
        {star(20, 11, "#fbe9eb")}
        {star(21, 11, "#ffffff")}
        {star(22, 11, "#fbe9eb")}
        {star(21, 12, "#fbe9eb")}
      </Pattern>
      <Pixels grid={MOON} scale={p / 2} className="absolute" style={{ top: p, right: p }} />
    </>
  );
}

function Cavern({ uid, p }: { uid: string; p: number }) {
  return (
    <>
      <Pattern id={`${uid}-stone`} w={12 * p} h={6 * p}>
        <rect width={12 * p} height={6 * p} fill="#1f0b10" />
        <rect x={0} y={0} width={5 * p} height={2 * p} fill="#4a2229" />
        <rect x={6 * p} y={0} width={5 * p} height={2 * p} fill="#3e1c22" />
        <rect x={0} y={3 * p} width={2 * p} height={2 * p} fill="#3e1c22" />
        <rect x={3 * p} y={3 * p} width={5 * p} height={2 * p} fill="#4a2229" />
        <rect x={9 * p} y={3 * p} width={3 * p} height={2 * p} fill="#3e1c22" />
        <rect x={p} y={0} width={p} height={p / 2} fill="#5c2c34" />
        <rect x={4 * p} y={3 * p} width={p} height={p / 2} fill="#5c2c34" />
      </Pattern>
      {/* glowing ruby clusters in the corners */}
      {[{ left: p }, { right: p }].map((side, i) => (
        <div key={i} className="absolute flex items-end" style={{ ...side, bottom: 0, gap: p / 4 }}>
          <span className="absolute inset-x-0 bottom-0 top-1/3 bg-brand/25" />
          <Pixels grid={CRYSTAL} scale={p / 4} className="relative" />
          <Pixels grid={CRYSTAL} scale={p / 2} className="relative" />
          <Pixels grid={CRYSTAL} scale={(p * 3) / 4} className="relative" />
        </div>
      ))}
    </>
  );
}

function Sunrise({ uid, p }: { uid: string; p: number }) {
  return (
    <>
      <Bands colours={["#ffe7a8", "#ffd27a", "#ffb36b", "#ff9466", "#f47a6b"]} />
      <Pixels grid={SUN} scale={p} className="absolute" style={{ left: "52%", bottom: 6 * p }} />
      <Pattern id={`${uid}-citadel`} w={12 * p} h={6 * p} className={`absolute inset-x-0 bottom-0 w-full ${p === 4 ? "h-6" : "h-3"}`}>
        {/* tower */}
        <rect x={0} y={p} width={4 * p} height={5 * p} fill="#7a1420" />
        <rect x={0} y={0} width={p} height={p} fill="#7a1420" />
        <rect x={3 * p} y={0} width={p} height={p} fill="#7a1420" />
        <rect x={1.5 * p} y={2.5 * p} width={p} height={1.5 * p} fill="#f5c542" />
        {/* wall with crenels */}
        <rect x={4 * p} y={3 * p} width={8 * p} height={3 * p} fill="#5c0f19" />
        {[5, 7, 9, 11].map((x) => <rect key={x} x={x * p} y={2 * p} width={p} height={p} fill="#5c0f19" />)}
      </Pattern>
    </>
  );
}

export default function Habitat({ id, compact = false }: { id?: string; compact?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  if (!id) return null;
  const p = compact ? 2 : 4;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {id === "habitat-midnight" && <Midnight uid={uid} p={p} />}
      {id === "habitat-cavern" && <Cavern uid={uid} p={p} />}
      {id === "habitat-sunrise" && <Sunrise uid={uid} p={p} />}
    </div>
  );
}
