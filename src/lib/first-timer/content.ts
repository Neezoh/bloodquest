// Words and pictures for the First-Timer Quest. General guidance only: staff check eligibility on the day.
// Please have the text checked against Pusat Darah Negara's current criteria before a real launch.

export const GENERAL_NOTE = "General guidance. Staff check your eligibility on the day.";

export type Step = {
  id: string;
  title: string;
  icon: keyof typeof ICONS;
  what: string;
  reassure: string;
  time: string;
};

export const steps: Step[] = [
  {
    id: "register",
    title: "Registration and IC/form check",
    icon: "clipboard",
    time: "~10 min",
    what: "Bring your IC. You register and fill in a short health form, and staff check your details.",
    reassure: "Staff guide you through every form. Ask them anything, there are no silly questions.",
  },
  {
    id: "screen",
    title: "Finger-prick iron and blood pressure check",
    icon: "heart",
    time: "~10 min",
    what: "A quick finger-prick checks your iron level (haemoglobin), and a nurse checks your blood pressure.",
    reassure: "It is over in moments. If your iron is a little low today, you simply try again later. It is not a failure.",
  },
  {
    id: "donate",
    title: "The donation",
    icon: "drop",
    time: "~8-10 min",
    what: "You sit or lie back while one bag of blood is collected. It takes about 8 to 10 minutes and is painless after a quick pinch.",
    reassure: "Look away, breathe slowly and chat with the team. Tell them straight away if you feel strange.",
  },
  {
    id: "rest",
    title: "Snacks, hydration and rest",
    icon: "cookie",
    time: "10-15 min",
    what: "Rest for 10 to 15 minutes with water and a snack before you leave. Then you are a real lifesaver.",
    reassure: "Drink plenty of water and skip heavy lifting or hard exercise for the rest of the day.",
  },
];

export type MythCard = {
  id: string;
  claim: string;
  isFact: boolean;
  explain: string;
};

export const myths: MythCard[] = [
  {
    id: "faint",
    claim: "Most people faint or get dizzy when they donate blood.",
    isFact: false,
    explain: "Most donors feel fine. Eating well, drinking water and resting afterwards help a lot, and staff will lay you back if you feel dizzy.",
  },
  {
    id: "disease",
    claim: "You can catch a disease from the needle when you donate.",
    isFact: false,
    explain: "Every donation uses brand-new, sterile, single-use equipment that is thrown away afterwards. You cannot catch anything from donating.",
  },
  {
    id: "iron",
    claim: "Low iron is a common reason people are asked to wait.",
    isFact: true,
    explain: "The finger-prick checks your iron (haemoglobin). If it is low, eat iron-rich foods like beans, leafy greens and lean meat, then try again later.",
  },
  {
    id: "weight",
    claim: "Donating blood makes you gain weight.",
    isFact: false,
    explain: "Donating does not cause weight gain. The snack afterwards is just a little thank-you to help you recover.",
  },
  {
    id: "weak",
    claim: "You will feel weak for days after donating.",
    isFact: false,
    explain: "After a rest and a snack most people feel normal. Your body replaces the fluid within about a day. Just go easy on exercise that day.",
  },
  {
    id: "recover",
    claim: "Resting 10-15 minutes with water and a snack helps you recover.",
    isFact: true,
    explain: "A short rest, water and a snack steady your body and make the rest of your day easier.",
  },
];

// Tiny pixel icons: one character per pixel, "." is empty.
export const PALETTE: Record<string, string> = {
  R: "#d62839",
  M: "#7a1420",
  B: "#fbe9eb",
  I: "#3a0f14",
  G: "#f5c542",
  W: "#ffffff",
  T: "#b8742a",
  N: "#2e9e4f",
};

const BASE = {
  clipboard: [
    "....IIII....",
    "..IIIGGIII..",
    "..IWWWWWWI..",
    "..IWIIIIWI..",
    "..IWWWWWWI..",
    "..IWIIIIWI..",
    "..IWWWWWWI..",
    "..IWIIWWWI..",
    "..IWWWWWWI..",
    "..IWRRWWWI..",
    "..IWWWWWWI..",
    "..IIIIIIII..",
  ],
  heart: [
    ".RRR....RRR.",
    "RRRRR..RRRRR",
    "RWWRRRRRRRRR",
    "RWRRRRRRRRRR",
    "RRRRRRRRRRRR",
    ".RRRRRRRRRR.",
    "..RRRRRRRR..",
    "...MRRRRM...",
    "....MRRM....",
    ".....MM.....",
  ],
  drop: [
    ".....RR.....",
    ".....RR.....",
    "....RRRR....",
    "....RRRR....",
    "...RRRRRR...",
    "..RRRRRRRR..",
    "..RWRRRRRR..",
    ".RRWRRRRRRR.",
    ".RRWRRRRRRR.",
    ".RRRRRRRRRR.",
    ".RRRRRRRRMR.",
    "..RRRRRRMM..",
    "...RRRRMM...",
    "....MMMM....",
  ],
  cookie: [
    "....TTTT....",
    "..TTGGGGTT..",
    ".TGGGTGGGGT.",
    ".TGTGGGGTGT.",
    "TGGGGGTGGGGT",
    "TGGTGGGGGTGT",
    "TGGGGGGTGGGT",
    "TGTGGTGGGGGT",
    ".TGGGGGGTGT.",
    ".TGTGGGGGGT.",
    "..TTGGGGTT..",
    "....TTTT....",
  ],
  shield: [
    "IIIIIIIIIIII",
    "IGGGGGGGGGGI",
    "IGGGGGGGGIGI",
    "IGGGGGGGIGGI",
    "IGIGGGGIGGGI",
    "IGGIGGIGGGGI",
    "IGGGIIGGGGGI",
    "IGGGGIGGGGGI",
    ".IGGGGGGGGI.",
    "..IGGGGGGI..",
    "...IGGGGI...",
    "....IGGI....",
    ".....II.....",
  ],
} as const satisfies Record<string, readonly string[]>;

/** Same shield in green, for a "ready" result. */
export const ICONS = { ...BASE, shieldGreen: BASE.shield.map((r) => r.replace(/G/g, "N")) } as const;
