import type { CSSProperties } from "react";
import { PALETTE } from "../_lib/heroes";

/** Grid rects placed at (x, y) inside a parent SVG. */
export function PixelRects({ grid, x = 0, y = 0 }: { grid: string[]; x?: number; y?: number }) {
  return (
    <>
      {grid.flatMap((row, gy) =>
        [...row].map((c, gx) =>
          c === "." ? null : <rect key={`${gx}-${gy}`} x={x + gx} y={y + gy} width={1} height={1} fill={PALETTE[c]} />,
        ),
      )}
    </>
  );
}

/** A standalone pixel sprite, `scale` screen pixels per grid cell. */
export default function Pixels({ grid, scale, className, style }: { grid: string[]; scale: number; className?: string; style?: CSSProperties }) {
  const w = grid[0].length;
  const h = grid.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w * scale} height={h * scale} className={`crisp ${className ?? ""}`} style={style} aria-hidden>
      <PixelRects grid={grid} />
    </svg>
  );
}
