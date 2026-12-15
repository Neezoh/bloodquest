import { badges as catalogue } from "@/lib/sample-data";

// Donations needed for each badge. (Squad Goals and Lifesaver need team challenges and emergency alerts,
// which are not live yet.)
export const earnedAt: Record<string, number> = { b1: 1, b2: 3, b3: 5, b6: 2 };

export const badgesFor = (donations: number) =>
  catalogue.map((b) => ({ ...b, earned: b.id in earnedAt && donations >= earnedAt[b.id] }));
