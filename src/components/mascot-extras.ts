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

import { type MascotFrame } from "@/components/Mascot";

/** Names of the approved frames you can build variants from. */
export type BaseFrame = MascotFrame;

/** Your extra frames, by name. */
export const EXTRA_FRAMES: Record<string, string[]> = {};
