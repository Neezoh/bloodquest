// Owner: Grace. Cavern Shop catalogue. Sample partners and rewards only.

export type CosmeticKind = "frame" | "title" | "theme";

export type Cosmetic = {
  id: string;
  category: "upgrade";
  kind: CosmeticKind;
  name: string;
  cost: number;
  /** frame: avatar classes. title: shown text. theme: header card colours. */
  frameClass?: string;
  title?: string;
  theme?: CardTheme;
};

export type CardTheme = { bg: string; text: string; accent: string };

export type Reward = {
  id: string;
  category: "reward";
  name: string;
  partner: string;
  description: string;
  cost: number;
};

export type ShopItem = Cosmetic | Reward;

export const DEFAULT_FRAME = "border-ink bg-blush";
export const DEFAULT_THEME: CardTheme = { bg: "#ffffff", text: "#3a0f14", accent: "#d62839" };

export const upgrades: Cosmetic[] = [
  { id: "frame-gold", category: "upgrade", kind: "frame", name: "Gold Frame", cost: 100, frameClass: "border-gold bg-blush shadow-[0_0_0_4px_#3a0f14]" },
  { id: "frame-maroon", category: "upgrade", kind: "frame", name: "Maroon Frame", cost: 120, frameClass: "border-maroon bg-[#f4d9dd] shadow-[0_0_0_4px_#3a0f14]" },
  { id: "frame-star", category: "upgrade", kind: "frame", name: "Star Frame", cost: 200, frameClass: "border-brand bg-gold shadow-[0_0_0_4px_#3a0f14]" },
  { id: "title-runner", category: "upgrade", kind: "title", name: "Title: Quest Runner", cost: 50, title: "Quest Runner" },
  { id: "title-night", category: "upgrade", kind: "title", name: "Title: Night Shift Hero", cost: 80, title: "Night Shift Hero" },
  { id: "title-legend", category: "upgrade", kind: "title", name: "Title: Lifeblood Legend", cost: 150, title: "Lifeblood Legend" },
  { id: "theme-blush", category: "upgrade", kind: "theme", name: "Blush Card", cost: 60, theme: { bg: "#fbe9eb", text: "#3a0f14", accent: "#d62839" } },
  { id: "theme-gold", category: "upgrade", kind: "theme", name: "Gold Card", cost: 100, theme: { bg: "#f5c542", text: "#3a0f14", accent: "#7a1420" } },
  { id: "theme-maroon", category: "upgrade", kind: "theme", name: "Maroon Card", cost: 150, theme: { bg: "#7a1420", text: "#ffffff", accent: "#f5c542" } },
];

export const rewards: Reward[] = [
  { id: "reward-drink", category: "reward", name: "Free drink", partner: "Sample Juice Bar", description: "One free drink after your donation.", cost: 50 },
  { id: "reward-cafe", category: "reward", name: "10% off", partner: "Sample Cafe", description: "10% off your next order.", cost: 100 },
  { id: "reward-tote", category: "reward", name: "Event tote bag", partner: "BloodQuest events", description: "Collect at any BloodQuest drive booth.", cost: 150 },
  { id: "reward-priority", category: "reward", name: "Priority slot pass", partner: "BloodQuest events", description: "Skip the queue at your next registered drive.", cost: 250 },
];

export function findItem(id: string): ShopItem | undefined {
  return [...upgrades, ...rewards].find((i) => i.id === id);
}
