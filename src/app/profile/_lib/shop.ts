// Owner: Grace. Cavern Shop catalogue. Sample partners and rewards only.
// Milestone titles live on the Badges page, so the shop sells visual RPG upgrades only.

export type CosmeticKind = "gear" | "aura" | "habitat";

export type Cosmetic = {
  id: string;
  category: "upgrade";
  kind: CosmeticKind;
  name: string;
  blurb: string;
  cost: number;
};

export type Reward = {
  id: string;
  category: "reward";
  name: string;
  partner: string;
  description: string;
  cost: number;
};

export type ShopItem = Cosmetic | Reward;

export const upgradeGroups: { kind: CosmeticKind; label: string; hint: string }[] = [
  { kind: "gear", label: "Hero companions & gear", hint: "Shows on your hero's avatar" },
  { kind: "aura", label: "Avatar auras", hint: "Animated effect around your avatar" },
  { kind: "habitat", label: "Hero habitats", hint: "Pixel scene behind your hero card" },
];

export const upgrades: Cosmetic[] = [
  { id: "gear-cape", category: "upgrade", kind: "gear", name: "Crimson Cape", blurb: "A pixel cape behind your hero.", cost: 80 },
  { id: "gear-familiar", category: "upgrade", kind: "gear", name: "Pixel Drop Familiar", blurb: "A bouncing drop buddy at your side.", cost: 150 },
  { id: "gear-shield", category: "upgrade", kind: "gear", name: "Healer's Aegis Shield", blurb: "A relic shield on your avatar frame.", cost: 220 },
  { id: "aura-pulse", category: "upgrade", kind: "aura", name: "Heartbeat Pulse", blurb: "An 8-bit pulse glow around your avatar.", cost: 100 },
  { id: "aura-sparkles", category: "upgrade", kind: "aura", name: "Starlight Sparkles", blurb: "Pixel stars twinkle around your avatar.", cost: 150 },
  { id: "aura-embers", category: "upgrade", kind: "aura", name: "Crimson Embers", blurb: "Embers rise around your avatar frame.", cost: 250 },
  { id: "habitat-midnight", category: "upgrade", kind: "habitat", name: "Midnight Sanctuary", blurb: "A starry pixel night sky.", cost: 100 },
  { id: "habitat-cavern", category: "upgrade", kind: "habitat", name: "Crystal Cavern", blurb: "Stonework with glowing ruby crystals.", cost: 160 },
  { id: "habitat-sunrise", category: "upgrade", kind: "habitat", name: "Sunrise Citadel", blurb: "A warm 8-bit dawn over the citadel.", cost: 220 },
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
