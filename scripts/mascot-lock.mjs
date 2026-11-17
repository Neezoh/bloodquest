// Mascot lock. Doc's DESIGN (src/components/Mascot.tsx: palette and frames) is final and only the
// project owner may change it. New movements and face expressions are allowed elsewhere
// (TabMascot.tsx, mascot.css, mascot-extras.ts).
//
//   node scripts/mascot-lock.mjs check    fail if any locked file differs from mascot.lock
//   node scripts/mascot-lock.mjs update   (owner only) re-record the hashes after an approved change
//
// `npm run build` runs `check` first, so a modified mascot cannot be deployed.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const LOCKED = ["src/components/Mascot.tsx"];
const LOCK_FILE = join(root, "mascot.lock");

// Normalise line endings so Windows (CRLF) and Linux/CI (LF) hash the same.
const hash = (file) =>
  createHash("sha256")
    .update(readFileSync(join(root, file), "utf8").replace(/\r\n/g, "\n"))
    .digest("hex");

const current = Object.fromEntries(LOCKED.map((f) => [f, hash(f)]));
const mode = process.argv[2] ?? "check";

if (mode === "update") {
  writeFileSync(LOCK_FILE, JSON.stringify(current, null, 2) + "\n");
  console.log("mascot.lock updated. Commit it together with the mascot change (owner only).");
} else {
  let locked;
  try {
    locked = JSON.parse(readFileSync(LOCK_FILE, "utf8"));
  } catch {
    console.error("mascot.lock is missing or unreadable. Restore it from git.");
    process.exit(1);
  }
  const changed = LOCKED.filter((f) => locked[f] !== current[f]);
  if (changed.length) {
    console.error(
      "\nThe mascot is locked and these files were changed:\n" +
        changed.map((f) => "  - " + f).join("\n") +
        "\n\nDoc's design is locked. Undo your changes (git checkout -- <file>). To add a movement or face\nexpression, use src/components/mascot-extras.ts or TabMascot.tsx instead.\n",
    );
    process.exit(1);
  }
  console.log("Mascot lock OK.");
}
