import { ICONS, PALETTE } from "@/lib/first-timer/content";

/** A small pixel-art icon, `scale` screen pixels per grid cell. */
export default function PixelIcon({ name, scale = 8, className }: { name: keyof typeof ICONS; scale?: number; className?: string }) {
  const grid: readonly string[] = ICONS[name];
  const w = grid[0].length;
  return (
    <svg viewBox={`0 0 ${w} ${grid.length}`} width={w * scale} height={grid.length * scale} className={`crisp shrink-0 ${className ?? ""}`} aria-hidden>
      {grid.flatMap((row, y) =>
        [...row].map((c, x) => (c === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={PALETTE[c]} />)),
      )}
    </svg>
  );
}
