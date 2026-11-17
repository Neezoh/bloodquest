// 8x10 pixel blood drop with a quest star, drawn as hard-edged rects.
const GRID = [
  "...##...",
  "...##...",
  "..####..",
  ".######.",
  ".######.",
  "###.####",
  "##...###",
  "###.####",
  ".######.",
  "..####..",
];

export default function PixelDrop({ size = 48, dim = false }: { size?: number; dim?: boolean }) {
  const fill = dim ? "#c9b3b6" : "#d62839";
  const star = dim ? "#f1e9ea" : "#fbe9eb";
  return (
    <svg viewBox="0 0 8 10" width={size} height={(size / 8) * 10} className="crisp" aria-hidden>
      {GRID.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />,
        ),
      )}
      <rect x={3} y={6} width={2} height={1} fill={star} />
      <rect x={3.5} y={5} width={1} height={3} fill={star} />
    </svg>
  );
}
