// "Doc", the BloodQuest mascot: a 40x36 pixel chibi doctor with an IV stand.
//
// LOCKED. Doc's design (the palette and frames in this file) is final and protected by
// mascot.lock, CODEOWNERS and CI (see docs/ui-ownership.md). Only the project owner may change it.
// New movements and face expressions are welcome: add them in mascot-extras.ts / TabMascot.tsx.
//
//  idle / wave1 / wave2  front-facing, standing next to the IV stand
//  push1 / push2         side profile facing right, pushing the stand ahead of him
//  pull1 / pull2         side profile facing right, pulling the stand behind him
//                        (TabMascot flips these with scaleX(-1) to travel left)
//
// Frames are built from small drawing helpers (shapes, then an automatic dark
// outline pass) and returned as strings of palette keys; "." is transparent.

export type MascotFrame = "idle" | "wave1" | "wave2" | "push1" | "push2" | "pull1" | "pull2";

export const PALETTE: Record<string, string> = {
  O: "#3b2a24", // outline
  S: "#f6cfa8", // skin
  s: "#e8a060", // face shade (orange)
  b: "#8b4513", // face contour, ears (brown)
  F: "#f4f4f4", // hair / mustache white
  q: "#a8a8a8", // hair / mustache grey
  g: "#979797", // hair shadow band
  a: "#555555", // glasses frame, hair bar, mustache outline
  L: "#ffffff", // lens
  W: "#ffffff", // doctor coat
  w: "#cdd7e3", // coat shade
  B: "#3fb6b0", // scrubs
  Z: "#3d4452", // stethoscope tube
  V: "#c4ccd6", // stethoscope chest piece
  K: "#33415c", // trousers
  N: "#2a1d18", // shoes
  Y: "#8a94a6", // IV stand steel
  P: "#d62839", // blood bag
  U: "#c23a48", // IV tube
};

export const MASCOT_W = 44;
export const MASCOT_H = 36;
const OX = 8; // the doctor is drawn in his own coordinates (centre x=16), shifted by OX
/** Horizontal centre of the doctor himself, as a fraction of the canvas width. */
export const MASCOT_CENTER = (16 + OX) / MASCOT_W;
const POLE_BESIDE = OX + 3; // stand next to / behind him
const POLE_AHEAD = OX + 30; // stand pushed in front of him

type Grid = string[][];
const blank = (): Grid => Array.from({ length: MASCOT_H }, () => Array<string>(MASCOT_W).fill("."));

function px(g: Grid, x: number, y: number, c: string) {
  if (x >= 0 && x < MASCOT_W && y >= 0 && y < MASCOT_H) g[y][x] = c;
}
function rect(g: Grid, x: number, y: number, w: number, h: number, c: string) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(g, x + i, y + j, c);
}
function stamp(g: Grid, x: number, y: number, rows: string[]) {
  rows.forEach((r, j) => [...r].forEach((c, i) => c !== "." && px(g, x + i, y + j, c)));
}

// Doctor-space versions (x shifted by OX)
const dpx = (g: Grid, x: number, y: number, c: string) => px(g, x + OX, y, c);
const drect = (g: Grid, x: number, y: number, w: number, h: number, c: string) => rect(g, x + OX, y, w, h, c);
const dstamp = (g: Grid, x: number, y: number, rows: string[]) => stamp(g, x + OX, y, rows);

const near4 = (g: Grid, x: number, y: number) => [g[y - 1]?.[x], g[y + 1]?.[x], g[y]?.[x - 1], g[y]?.[x + 1]];

/** One-pixel dark outline around the silhouette, then serialise. */
function finish(g: Grid): string[] {
  const out = g.map((r) => [...r]);
  for (let y = 0; y < MASCOT_H; y++)
    for (let x = 0; x < MASCOT_W; x++) {
      if (g[y][x] !== ".") continue;
      if (near4(g, x, y).some((c) => c !== undefined && c !== "." && c !== "O")) out[y][x] = "O";
    }
  return out.map((r) => r.join(""));
}

// ---------------------------------------------------------------- IV stand (absolute x)

function stand(g: Grid, pole: number, bagSide: -1 | 1, handY: number) {
  rect(g, pole, 3, 1, 31, "Y"); // pole, y3..33
  px(g, pole, 2, "Y");
  rect(g, bagSide < 0 ? pole - 4 : pole, 3, 5, 1, "Y"); // hanging bar, on the bag side only
  const x0 = bagSide < 0 ? pole - 4 : pole + 1;
  stamp(g, x0, 5, [".PP.", "PPPP", "PLLP", "PLLP", "PPPP", ".PP."]);
  px(g, x0 + 1, 4, "Y");
  px(g, x0 + 2, 4, "Y");
  // tube from the bag down to the doctor's hand
  const tx = x0 + (bagSide < 0 ? 1 : 2);
  rect(g, tx, 11, 1, handY - 10, "U");
  if (tx < pole) rect(g, tx, handY, pole - tx, 1, "U");
  else rect(g, pole + 1, handY, tx - pole, 1, "U");
  rect(g, pole - 4, 33, 7, 1, "Y"); // base
  [pole - 4, pole, pole + 2].forEach((x) => px(g, x, 34, "N")); // wheels
}

// ---------------------------------------------------------------- front-facing doctor

// The head is drawn row by row. Each row is a list of spans "<colour><from>-<to>"
// (column numbers inside the 22-wide head, left to right), e.g. "F6-9 a10" paints
// columns 6..9 with colour F and column 10 with colour a. Row 0 is canvas row 1;
// the automatic outline adds the dark ring around the whole silhouette.
const HEAD_X = 5;
const HEAD_Y = 1;

function paintHead(g: Grid, rows: string[]) {
  rows.forEach((row, j) => {
    for (const [, c, a, b] of row.matchAll(/([A-Za-z])(\d+)(?:-(\d+))?/g)) {
      const from = Number(a);
      const to = b === undefined ? from : Number(b);
      drect(g, HEAD_X + from, HEAD_Y + j, to - from + 1, 1, c);
    }
  });
}

// Front view (approved): fluffy white hair with three bumps and a grey band, round
// dark frames with plain white lenses (no eyes), face shaded orange on the left with
// brown ears and jaw, white handlebar mustache.
const HEAD_FRONT = [
  "F6-9 F11-13 F16-18",
  "F4-9 a10 F11-13 a14-15 F16-19",
  "F2-6 a7 q8-9 F10 a11 q12-13 F14 a15 F16-17 a18 F19-20",
  "F1-3 q4-19 F20-21",
  "F1-3 g4-19 F20-21",
  "F1-3 a4-19 F20-21",
  "F2-3 a4 s5-6 S7-18 b19",
  "F2-3 a4 s5-6 S7-18 b19",
  "F2-3 a4 s5-6 S7 a8-9 S10-15 a16-17 S18 b19",
  "a2-7 L8-9 a10-15 L16-17 a18-19",
  "b1 s2-6 a7 L8-9 a10 S11-14 a15 L16-17 a18 s19 b20",
  "b1 s2 b3 s4-7 a8-11 q12-13 a14-17 S18 s19 b20",
  "b2-3 s4-7 S8 a9 F10-11 a12-13 F14-15 a16 S17-18 b19",
  "b3 s4-7 a8 q9 F10-11 S12-13 F14-15 q16 a17 S18 b19",
  "b3 s4-7 a8-10 S11-14 a15-17 b18",
  "b4 s5-8 S9-16 b17",
  "b5-6 s7 S8-15 b16",
  "b6-15",
];

function headFront(g: Grid) {
  paintHead(g, HEAD_FRONT);
}

function bodyFront(g: Grid, wave: 0 | 1 | 2) {
  // trousers and shoes
  drect(g, 12, 30, 3, 3, "K");
  drect(g, 17, 30, 3, 3, "K");
  drect(g, 11, 33, 4, 2, "N");
  drect(g, 17, 33, 4, 2, "N");
  // white doctor coat
  drect(g, 10, 20, 12, 10, "W");
  drect(g, 10, 29, 12, 1, "w");
  drect(g, 21, 20, 1, 9, "w");
  drect(g, 15, 23, 2, 6, "w"); // front placket
  // teal scrubs showing at the neck
  dstamp(g, 13, 20, ["BBBBBB", ".BBBB.", "..BB.."]);
  // stethoscope round the neck
  [[12, 20], [12, 21], [13, 22], [14, 23], [19, 20], [19, 21], [18, 22], [17, 23], [15, 24], [16, 24]].forEach(
    ([x, y]) => dpx(g, x, y, "Z"),
  );
  dstamp(g, 14, 25, ["ZVVZ", "ZVVZ", ".ZZ."]);

  // left arm reaches out to hold the IV stand
  drect(g, 8, 21, 2, 2, "W");
  drect(g, 5, 23, 5, 2, "W");
  drect(g, 2, 22, 3, 3, "S");
  // right arm: hanging or waving
  if (wave === 0) {
    drect(g, 22, 21, 2, 6, "W");
    drect(g, 23, 21, 1, 6, "w");
    drect(g, 22, 27, 2, 2, "S");
  } else {
    const ax = wave === 1 ? 26 : 27;
    drect(g, 22, 21, ax + 2 - 22, 2, "W");
    drect(g, ax, 20, 2, 2, "W");
    drect(g, ax, 17, 3, 3, "S");
  }
}

function frontFrame(wave: 0 | 1 | 2): string[] {
  const g = blank();
  stand(g, POLE_BESIDE, -1, 24);
  bodyFront(g, wave);
  headFront(g);
  return finish(g);
}

// ---------------------------------------------------------------- side-profile doctor

// Walking view (facing right): the same face turned three-quarters. Same hair, the
// glasses and mustache shifted two pixels toward the direction of travel, the near
// sideburn hidden behind the cheek, and a nose bump on the leading edge.
const HEAD_SIDE = [
  "F6-9 F11-13 F16-18",
  "F4-9 a10 F11-13 a14-15 F16-19",
  "F2-6 a7 q8-9 F10 a11 q12-13 F14 a15 F16-17 a18 F19-20",
  "F1-3 q4-19 F20-21",
  "F1-3 g4-19 F20-21",
  "F1-3 a4-19 F20-21",
  "F2-3 a4 s5-6 S7-19 b20",
  "F2-3 a4 s5-6 S7-19 b20",
  "F2-3 a4 s5-6 S7-9 a10-11 S12-17 a18-19 b20",
  "a2-9 L10-11 a12-17 L18-19 a20",
  "b1 s2-8 a9 L10-11 a12 S13-16 a17 L18-19 a20 S21",
  "b1 s2 b3 s4-9 a10-13 q14-15 a16-19 S20-21",
  "b2-3 s4-9 S10 a11 F12-13 a14-15 F16-17 a18 S19-20 b21",
  "b3 s4-9 a10 q11 F12-13 S14-15 F16-17 q18 a19 S20 b21",
  "b3 s4-9 a10-12 S13-16 a17-19 b20",
  "b4 s5-10 S11-18 b19",
  "b5-6 s7-9 S10-17 b18",
  "b7-16",
];

function headSide(g: Grid) {
  paintHead(g, HEAD_SIDE);
}

function bodySide(g: Grid, gait: 1 | 2, mode: "push" | "pull") {
  // legs
  if (gait === 1) {
    drect(g, 12, 30, 8, 1, "K");
    drect(g, 10, 31, 3, 1, "K");
    drect(g, 9, 32, 3, 1, "K");
    drect(g, 8, 33, 4, 1, "N");
    drect(g, 7, 34, 5, 1, "N");
    drect(g, 18, 31, 3, 1, "K");
    drect(g, 19, 32, 3, 1, "K");
    drect(g, 19, 33, 4, 1, "N");
    drect(g, 19, 34, 5, 1, "N");
  } else {
    drect(g, 12, 30, 8, 1, "K");
    drect(g, 13, 31, 6, 2, "K");
    drect(g, 12, 33, 8, 2, "N");
  }
  // coat
  drect(g, 11, 20, 10, 10, "W");
  drect(g, 11, 20, 1, 9, "w");
  drect(g, 11, 29, 10, 1, "w");
  drect(g, 19, 20, 2, 2, "B");

  // arm holding the stand
  if (mode === "push") {
    drect(g, 19, 22, 10, 2, "W");
    drect(g, 29, 22, 3, 3, "S");
  } else {
    drect(g, 5, 22, 6, 2, "W");
    drect(g, 2, 22, 3, 3, "S");
  }
  // stethoscope hanging at the front of the chest
  drect(g, 19, 22, 1, 3, "Z");
  drect(g, 19, 25, 2, 2, "V");
  drect(g, 19, 27, 2, 1, "Z");
}

function sideFrame(gait: 1 | 2, mode: "push" | "pull"): string[] {
  const g = blank();
  if (mode === "push") stand(g, POLE_AHEAD, 1, 24);
  else stand(g, POLE_BESIDE, -1, 24);
  bodySide(g, gait, mode);
  headSide(g);
  return finish(g);
}

export const FRAMES: Record<MascotFrame, string[]> = {
  idle: frontFrame(0),
  wave1: frontFrame(1),
  wave2: frontFrame(2),
  push1: sideFrame(1, "push"),
  push2: sideFrame(2, "push"),
  pull1: sideFrame(1, "pull"),
  pull2: sideFrame(2, "pull"),
};

// ---------------------------------------------------------------- extending (allowed)
// Teammates may ADD movements and face expressions without touching the design above:
// build a variant of an approved frame with `variant()` in src/components/mascot-extras.ts
// and pass it to <Mascot frame={...} />.

/** One pixel to change: column x, row y (canvas coordinates, 40x36), palette key. */
export type Patch = [x: number, y: number, key: string];

/** Copy of an approved frame with some pixels replaced (e.g. a different mouth or eyebrows). */
export function variant(base: MascotFrame, patches: Patch[]): string[] {
  const rows = FRAMES[base].map((r) => [...r]);
  for (const [x, y, key] of patches) if (rows[y]?.[x] !== undefined) rows[y][x] = key;
  return rows.map((r) => r.join(""));
}

export default function Mascot({
  frame = "idle",
  scale = 2,
  palette,
}: {
  frame?: MascotFrame | string[];
  scale?: number;
  /** Extra colours for new keys used by custom frames. Cannot recolour the base palette. */
  palette?: Record<string, string>;
}) {
  const rows = typeof frame === "string" ? FRAMES[frame] : frame;
  const colours = { ...palette, ...PALETTE };
  return (
    <svg
      viewBox={`0 0 ${MASCOT_W} ${MASCOT_H}`}
      width={MASCOT_W * scale}
      height={MASCOT_H * scale}
      className="mascot-crisp"
      role="img"
      aria-label="Doc, the BloodQuest mascot"
    >
      {rows.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={colours[c]} />,
        ),
      )}
    </svg>
  );
}
