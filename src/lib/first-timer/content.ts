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
    id: "checkin",
    title: "Check-in and mini health check",
    icon: "clipboard",
    time: "~10 min",
    what: "Show your ID and answer a few simple health questions. A quick finger-prick checks your iron level (haemoglobin).",
    reassure: "Staff guide you through every form. Ask them anything, there are no silly questions.",
  },
  {
    id: "nurse",
    title: "Quick nurse screening",
    icon: "heart",
    time: "~10 min",
    what: "A nurse checks your blood pressure, pulse and temperature, then chats with you in private about your health.",
    reassure: "They only say yes when it is safe for you. If it is not your day, you can simply try again later.",
  },
  {
    id: "donate",
    title: "The donation",
    icon: "drop",
    time: "~8-10 min",
    what: "You sit or lie back while one bag of blood is collected. The donation itself takes about 8 to 10 minutes.",
    reassure: "Look away, breathe slowly and chat with the team. Tell them straight away if you feel strange.",
  },
  {
    id: "rest",
    title: "Snacks, rest and recovery",
    icon: "cookie",
    time: "~15 min",
    what: "Rest for 10 to 15 minutes with a drink and a snack before you leave. Then you are a real lifesaver.",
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
    id: "pinch",
    claim: "Most donors only feel a quick pinch.",
    isFact: true,
    explain: "You feel a brief pinch when the needle goes in, then very little. Trained staff do this every day, so you are in good hands.",
  },
  {
    id: "faint",
    claim: "Most people faint when they donate blood.",
    isFact: false,
    explain: "Most donors feel fine. Eating well, drinking water and resting afterwards help a lot, and staff will lay you back if you feel dizzy.",
  },
  {
    id: "eligible",
    claim: "There is a minimum weight and iron level to donate.",
    isFact: true,
    explain: "Donors need a safe weight and enough iron (haemoglobin). Staff check both on the day. Not eligible this time? Eat iron-rich foods and try again later.",
  },
  {
    id: "illness",
    claim: "You can catch an illness from donating blood.",
    isFact: false,
    explain: "Every donation uses brand-new, sterile, single-use equipment that is thrown away afterwards.",
  },
  {
    id: "weak",
    claim: "You will feel weak for days after donating.",
    isFact: false,
    explain: "After a rest and a snack most people feel normal. Your body replaces the fluid within about a day. Just go easy on exercise that day.",
  },
  {
    id: "prep",
    claim: "Eating and drinking well before you donate helps.",
    isFact: true,
    explain: "A good meal and plenty of water before you come keep you steady and make the whole visit more comfortable.",
  },
];

export const eligibilityChecks = [
  "I feel well today",
  "I have eaten a proper meal and drunk water",
  "I slept well last night",
  "I am within the age range for donors",
  "I weigh enough to donate safely",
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
};

export const ICONS = {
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
