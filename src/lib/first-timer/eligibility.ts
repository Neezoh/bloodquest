// Quest Readiness Check rules. Numbers supplied by the team from Pusat Darah Negara guidance:
// confirm them against PDN's current criteria before real use. Edit them here only.
// Answers are evaluated in the browser and never stored; only the outcome label is kept.

export const RULES = {
  minAge: 18,
  maxAge: 60,
  minorAge: 17, // may donate with a guardian's written consent
  minWeightKg: 45,
  minSleepHours: 5,
  mealWithinHours: 4,
  tattooMonths: 6,
  gapMonths: 3,
} as const;

export const DISCLAIMER = "Final eligibility is always confirmed by medical personnel on site.";

export type Answer = "" | "yes" | "no" | "unsure";
export type Form = {
  age: string;
  weight: string;
  consent: Answer; // only asked when age is 17
  well: Answer;
  sleep: Answer;
  meal: Answer;
  tattoo: Answer;
  pregnant: Answer;
  donated: Answer;
  meds: Answer;
};

export const EMPTY_FORM: Form = { age: "", weight: "", consent: "", well: "", sleep: "", meal: "", tattoo: "", pregnant: "", donated: "", meds: "" };

export type Question = { key: Exclude<keyof Form, "age" | "weight">; text: string };

export const questions: Question[] = [
  { key: "well", text: "Do you feel well and healthy today?" },
  { key: "sleep", text: `Did you sleep at least ${RULES.minSleepHours} hours last night?` },
  { key: "meal", text: `Have you eaten a meal in the last ${RULES.mealWithinHours} hours?` },
  { key: "tattoo", text: `Any tattoo or body piercing in the last ${RULES.tattooMonths} months?` },
  { key: "pregnant", text: "Are you pregnant or breastfeeding?" },
  { key: "donated", text: `Donated whole blood in the last ${RULES.gapMonths} months?` },
  { key: "meds", text: "Do you take medication or have a health condition?" },
];

export type Outcome = "ready" | "later" | "medical";
export type Note = { title: string; advice: string };
export type Result = { outcome: Outcome; later: Note[]; medical: Note[] };

/** Returns an error message to show, or the result. */
export function evaluate(f: Form): { error: string } | { result: Result } {
  const age = Number(f.age);
  const weight = Number(f.weight);
  if (!f.age || !Number.isFinite(age) || age <= 0 || age > 120) return { error: "Please enter your age." };
  if (!f.weight || !Number.isFinite(weight) || weight <= 0 || weight > 400) return { error: "Please enter your weight in kg." };
  if (questions.some((q) => f[q.key] === "")) return { error: "Please answer every question." };
  if (age === RULES.minorAge && f.consent === "") return { error: "Please answer the guardian consent question." };

  const later: Note[] = [];
  const medical: Note[] = [];

  if (age < RULES.minorAge || age > RULES.maxAge) {
    later.push({
      title: "Age",
      advice: `Donors are ${RULES.minAge}-${RULES.maxAge} years old (or ${RULES.minorAge} with a guardian's written consent). You can still help by learning the facts and telling friends about drives.`,
    });
  } else if (age === RULES.minorAge) {
    if (f.consent === "no") later.push({ title: "Guardian consent", advice: "At 17 you need a parent or guardian's written consent. Get that sorted, then you are good to go!" });
    else if (f.consent === "unsure") medical.push({ title: "Guardian consent", advice: "Ask the drive staff what consent form they need at 17." });
  }
  if (weight < RULES.minWeightKg) {
    later.push({ title: "Weight", advice: `You need to weigh at least ${RULES.minWeightKg} kg to donate safely. Until then, you can help by sharing quests with friends.` });
  }
  if (f.well === "no") later.push({ title: "Feeling unwell", advice: "Rest up and get better first. Come back once you feel completely well." });
  if (f.sleep === "no") later.push({ title: "Sleep", advice: `Rest ${RULES.minSleepHours}+ hours tonight, then you are good to go!` });
  if (f.meal === "no") later.push({ title: "Meal", advice: `Grab a proper meal and some water, then donate within ${RULES.mealWithinHours} hours of eating. You are good to go!` });
  if (f.tattoo === "yes") later.push({ title: "Tattoo or piercing", advice: `Wait until ${RULES.tattooMonths} months have passed since it was done, then come back.` });
  if (f.donated === "yes") later.push({ title: "Recent donation", advice: `Your body needs time. Come back once ${RULES.gapMonths} months have passed since your last donation.` });

  if (f.pregnant === "yes") medical.push({ title: "Pregnant or breastfeeding", advice: "Donating usually has to wait. The medical team or your doctor will tell you when it is safe." });
  if (f.meds === "yes") medical.push({ title: "Medication or health condition", advice: "Some medicines and conditions are fine, others need a wait. Tell the medical staff on site." });
  for (const q of questions) {
    if (f[q.key] === "unsure") medical.push({ title: "Not sure", advice: `You were not sure about: "${q.text}" Ask the medical staff on site.` });
  }

  const outcome: Outcome = later.length ? "later" : medical.length ? "medical" : "ready";
  return { result: { outcome, later, medical } };
}
