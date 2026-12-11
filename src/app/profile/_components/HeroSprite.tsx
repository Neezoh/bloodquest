import { PALETTE, type Hero } from "../_lib/heroes";

// Draws a hero grid as hard-edged rects, like src/components/PixelDrop.tsx.
export default function HeroSprite({ hero, size = 48, silhouette = false }: { hero: Hero; size?: number; silhouette?: boolean }) {
  const w = hero.grid[0].length;
  const h = hero.grid.length;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={(size / w) * h}
      className="crisp"
      opacity={silhouette ? 0.8 : 1}
      role="img"
      aria-label={silhouette ? "Locked hero" : hero.name}
    >
      {hero.grid.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "." ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={silhouette ? PALETTE.K : PALETTE[c]} />
          ),
        ),
      )}
    </svg>
  );
}
