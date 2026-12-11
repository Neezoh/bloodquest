// Owner: Grace. Pixel grids and colours for Cavern Shop cosmetics. Letters map to PALETTE in heroes.ts.

/** Drawn behind the hero, 16x9, from the shoulders down; 2px wider than the hero each side. */
export const CAPE = [
  "....KRRGGRRK....",
  "...KRRRRRRRRK...",
  "...KRRRRRRRRK...",
  "..KRRRRRRRRRRK..",
  "..KRMRRRRRRMRK..",
  ".KRRMRRRRRRMRRK.",
  ".KRMRRRRRRRRMRK.",
  "KRRMRRRRRRRRMRRK",
  "KKMKKMKKKKMKKMKK",
];

/** Mini blood-drop companion, 7x7. */
export const FAMILIAR = [
  "...K...",
  "..KRK..",
  ".KRRRK.",
  "KRKRKRK",
  "KRRRRRK",
  "KRBRRRK",
  ".KKKKK.",
];

/** Healer's Aegis relic, 7x8. */
export const SHIELD = [
  "KKKKKKK",
  "KGGGGGK",
  "KGGRGGK",
  "KGRRRGK",
  "KGGRGGK",
  ".KGGGK.",
  "..KGK..",
  "...K...",
];

export const STAR = [
  "..G..",
  "..G..",
  "GGWGG",
  "..G..",
  "..G..",
];

export const MOON = [
  "...BBBB.",
  ".BBBB...",
  ".BBB....",
  "BBB.....",
  "BBB.....",
  ".BBB....",
  ".BBBB...",
  "...BBBB.",
];

export const CRYSTAL = [
  "..K..",
  ".KBK.",
  ".KBRK",
  "KBRRK",
  "KBRRK",
  "KBRMK",
  "KBRMK",
  "KRRMK",
  "KKKKK",
];

export const SUN = [
  "....GGGG....",
  "..GGWWWWGG..",
  ".GWWWWWWWWG.",
  "GWWWWWWWWWWG",
];

/** Text colours on the hero card for each habitat (default is the plain white card). */
export type HabitatText = { text: string; accent: string; shadow?: string };

export const DEFAULT_HABITAT_TEXT: HabitatText = { text: "#3a0f14", accent: "#d62839" };

export const HABITAT_TEXT: Record<string, HabitatText> = {
  "habitat-midnight": { text: "#ffffff", accent: "#f5c542", shadow: "2px 2px 0 #140716" },
  "habitat-cavern": { text: "#ffffff", accent: "#ff8fa0", shadow: "2px 2px 0 #1a0a0d" },
  "habitat-sunrise": { text: "#3a0f14", accent: "#7a1420" },
};
