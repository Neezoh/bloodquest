// Owner: Grace. Hero roster for the Hero page. Original pixel sprites (12x14), no needle imagery.
// Each sprite row is 12 characters; "." is transparent, other letters map to PALETTE.

export const PALETTE: Record<string, string> = {
  K: "#3a0f14", // ink outline
  R: "#d62839", // brand red
  M: "#7a1420", // maroon
  B: "#fbe9eb", // blush
  W: "#ffffff",
  G: "#f5c542", // gold
  S: "#f2c3a0", // skin
  H: "#5a2a1a", // hair
  A: "#c9b3b6", // steel
};

export type Hero = {
  id: string;
  name: string;
  blurb: string;
  minLevel: number;
  /** Optional alternative unlock: enough donations also unlocks the hero. */
  minDonations?: number;
  grid: string[];
};

export const heroes: Hero[] = [
  {
    id: "rookie",
    name: "Rookie Drop",
    blurb: "Every legend starts with one drop.",
    minLevel: 1,
    grid: [
      ".....KK.....",
      "....KRRK....",
      "....KRRK....",
      "...KRRRRK...",
      "..KRRRRRRK..",
      "..KRBRRRRK..",
      ".KRRWKRWKRK.",
      ".KRRWKRWKRK.",
      ".KRRRRRRRRK.",
      ".KRRRMMRRRK.",
      "..KRRRRRRK..",
      "...KKKKKK...",
      "...KM..MK...",
      "...KK..KK...",
    ],
  },
  {
    id: "medic",
    name: "Field Medic",
    blurb: "Keeps the party topped up.",
    minLevel: 2,
    grid: [
      "....KKKK....",
      "...KHHHHK...",
      "..KHHHHHHK..",
      "..KWWRWWWK..",
      "..KSSSSSSK..",
      "..KSKSSKSK..",
      "..KSSSSSSK..",
      "...KSSSSK...",
      "..KWWRRWWK..",
      ".KWWWRRWWWK.",
      ".KSWWWWWWSK.",
      "..KWWWWWWK..",
      "..KMMKKMMK..",
      "..KKK..KKK..",
    ],
  },
  {
    id: "knight",
    name: "Plasma Knight",
    blurb: "Armoured, steady, always on time.",
    minLevel: 3,
    grid: [
      ".....GG.....",
      "....KKKK....",
      "...KAAAAK...",
      "..KAAAAAAK..",
      "..KKKKKKKK..",
      "..KAGAAGAK..",
      "..KAAAAAAK..",
      "...KKKKKK...",
      ".KKRRAARRKK.",
      "KAKRRAARRKAK",
      "KAKRRRRRRKAK",
      ".KKRRRRRRKK.",
      "...KAK.KAK..",
      "...KKK.KKK..",
    ],
  },
  {
    id: "ranger",
    name: "Platelet Ranger",
    blurb: "Scouts every drive in the region.",
    minLevel: 4,
    minDonations: 5,
    grid: [
      "....KKKK....",
      "...KMMMMK...",
      "..KMMMMMMK..",
      "..KMSSSSMK..",
      ".KMSKSSKSMK.",
      ".KMSSSSSSMK.",
      "..KMSSSSMK..",
      "..KMMGGMMK.K",
      ".KMMMMMMMMKG",
      ".KSMMMMMMSKG",
      "..KMMMMMMK.G",
      "..KMMMMMMK.K",
      "...KMK.KMK..",
      "...KKK.KKK..",
    ],
  },
  {
    id: "paladin",
    name: "Crimson Paladin",
    blurb: "Sworn protector of the blood bank.",
    minLevel: 5,
    grid: [
      ".....RR.....",
      "....RRRR....",
      "...KKKKKK...",
      "..KGGGGGGK..",
      "..KSKSSKSK..",
      "..KSSSSSSK..",
      "...KSSSSK...",
      ".RKGGWWGGKR.",
      "RRKGWRRWGKRR",
      "RRKGGWWGGKRR",
      "RRKGGGGGGKRR",
      ".RKGGKKGGKR.",
      "...KGK.KGK..",
      "...KKK.KKK..",
    ],
  },
];

export const DEFAULT_HERO_ID = "rookie";

export type HeroStats = { level: number; donations: number };

export function isUnlocked(hero: Hero, stats: HeroStats) {
  return stats.level >= hero.minLevel || (hero.minDonations !== undefined && stats.donations >= hero.minDonations);
}

export function unlockLabel(hero: Hero) {
  return hero.minDonations !== undefined
    ? `Reach LVL ${hero.minLevel} or ${hero.minDonations} donations to unlock`
    : `Reach LVL ${hero.minLevel} to unlock`;
}

export function findHero(id: string) {
  return heroes.find((h) => h.id === id) ?? heroes[0];
}
