// Dummy data only. Never put real donor data in this repo.
export type BloodType = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";

export type DonationEvent = {
  id: string;
  title: string;
  organiser: string;
  date: string;
  location: string;
  slots: number;
  registered: number;
  attended: number;
};

export const events: DonationEvent[] = [
  { id: "e1", title: "Hari Terbuka Blood Drive", organiser: "Sample College", date: "2026-12-05", location: "Dewan Serbaguna", slots: 120, registered: 84, attended: 61 },
  { id: "e2", title: "Mall Donation Day", organiser: "Sample NGO", date: "2026-12-12", location: "City Mall, Level 1", slots: 200, registered: 133, attended: 0 },
  { id: "e3", title: "Corporate CSR Challenge", organiser: "Sample Sdn Bhd", date: "2026-12-20", location: "Head Office Lobby", slots: 80, registered: 40, attended: 0 },
];

export const donor = {
  name: "Sample Donor",
  bloodType: "O+" as BloodType,
  donations: 3,
  level: 2,
  nextLevelAt: 5,
  lastDonation: "2026-08-14",
};

export const badges = [
  { id: "b1", name: "First Drop", description: "Complete your first donation", earned: true },
  { id: "b2", name: "Hat Trick", description: "Donate 3 times", earned: true },
  { id: "b3", name: "Quest Star", description: "Donate 5 times", earned: false },
  { id: "b4", name: "Squad Goals", description: "Join a team challenge", earned: false },
  { id: "b5", name: "Lifesaver", description: "Answer an emergency alert", earned: false },
  { id: "b6", name: "Regular", description: "Donate twice in one year", earned: true },
];
