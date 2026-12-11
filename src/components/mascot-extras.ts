// OPEN for the team: add new movements and face expressions for Doc here.
//
// Rules: do not change Doc's design. Never edit Mascot.tsx (it is locked). Build on the
// approved frames with variant(), which copies a frame and replaces a few pixels.
//
// Example (a surprised mouth on the front-facing idle frame), using canvas coordinates:
//
//   import { variant } from "@/components/Mascot";
//   export const SURPRISED = variant("idle", [
//     [22, 17, "O"], [23, 17, "O"], [22, 18, "O"], [23, 18, "O"],
//   ]);
//
// Show it with:  <Mascot frame={SURPRISED} />
// Sequences (walk cycles, blinks, celebrations) are driven from TabMascot.tsx.
// Tip: render any frame to an enlarged image to check it before committing.

import { variant, type MascotFrame, type Patch } from "@/components/Mascot";

/** Names of the approved frames you can build variants from. */
export type BaseFrame = MascotFrame;

/** Your extra frames, by name. */
export const EXTRA_FRAMES: Record<string, string[]> = {};

// ---------------------------------------------------------------- faces
// Doc's glasses are two 2x2 white lenses: left at x 21-22 / y 10-11, right at x 29-30 / y 10-11.
// The head (rows 0-15) is identical in idle, wave1 and wave2, so a face works on all three.
// The side-on walking frames have a different head and always keep the normal face.

export type DocFace = "normal" | "sleepy" | "cool" | "wink";

const LEFT_LENS: [number, number][] = [[21, 10], [22, 10], [21, 11], [22, 11]];
const RIGHT_LENS: [number, number][] = [[29, 10], [30, 10], [29, 11], [30, 11]];

const FACE_PATCHES: Record<Exclude<DocFace, "normal">, Patch[]> = {
  // Heavy eyelids: the top row of each lens turns the colour of the glasses frame.
  sleepy: [[21, 10, "a"], [22, 10, "a"], [29, 10, "a"], [30, 10, "a"]],
  // Sunglasses: dark lenses with one light glint each.
  cool: [
    ...[...LEFT_LENS, ...RIGHT_LENS].map(([x, y]): Patch => [x, y, "O"]),
    [21, 10, "V"],
    [29, 10, "V"],
  ],
  // Right eye closed.
  wink: RIGHT_LENS.map(([x, y]): Patch => [x, y, "a"]),
};

const cache = new Map<string, string[]>();

/** Doc in a pose with a face. Falls back to the plain pose for the side-on walking frames. */
export function docFrame(face: DocFace, pose: MascotFrame): MascotFrame | string[] {
  if (face === "normal" || !(pose === "idle" || pose === "wave1" || pose === "wave2")) return pose;
  const key = `${face}:${pose}`;
  let rows = cache.get(key);
  if (!rows) {
    rows = variant(pose, FACE_PATCHES[face]);
    cache.set(key, rows);
  }
  return rows;
}
