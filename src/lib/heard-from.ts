// "Where did you hear about BloodQuest?" choices. The ids are stored in profiles.heard_from
// (supabase/migrations/0013_heard_from.sql), so keep the two lists in step.
export const HEARD_FROM = [
  { id: "tiktok", label: "TikTok" },
  { id: "instagram", label: "Instagram" },
  { id: "facebook", label: "Facebook" },
  { id: "whatsapp", label: "WhatsApp channel" },
  { id: "telegram", label: "Telegram channel" },
] as const;

export type HeardFrom = (typeof HEARD_FROM)[number]["id"];

export const heardFromLabel = (id: string) => (id === "unanswered" ? "Not answered yet" : HEARD_FROM.find((h) => h.id === id)?.label ?? id);
