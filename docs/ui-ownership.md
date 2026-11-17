# UI ownership and the mascot lock

## Who owns what (from the team polls, 14 Nov 2026)
Each owner adds upgrades and new features to their own UI only. Four of five members voted; the
project owner (Niza) takes the mascot, the backend and merging.

### End user UI (phone)
| UI | Route / files | Owner | Branch |
|---|---|---|---|
| Home | `src/app/page.tsx` | Wan | `feature/wan-home-event-creation` |
| Quest (events, detail, registration) | `src/app/events/`, `src/components/EventCard.tsx` | Rach | `feature/rach-quest-campaign-summary` |
| Badges | `src/app/badges/` | Nufah | `feature/nufah-badges-attendance` |
| Hero (profile) | `src/app/profile/` | Grace | `feature/grace-hero-reminders` |

### Buyer UI (laptop dashboard)
| UI | Route / files | Owner | Branch |
|---|---|---|---|
| Event creation | `src/app/dashboard/events/new/` | Wan | `feature/wan-home-event-creation` |
| Registration vs attendance | `src/app/dashboard/attendance/` | Nufah | `feature/nufah-badges-attendance` |
| Reminders (auto reminder / post rewards) | `src/app/dashboard/reminders/` | Grace | `feature/grace-hero-reminders` |
| Campaign summary | `src/app/dashboard/campaigns/` | Rach | `feature/rach-quest-campaign-summary` |

### Project owner (Niza)
Mascot design (locked), backend / Supabase (`src/lib/supabase/`, `supabase/`), the app shell
(`src/components/AppShell.tsx`, agree changes in the group chat) and reviewing pull requests into `main`.

## Rules for owners
- Work on your branch (listed above), commit often, and open a pull request into `main` when a feature is ready.
- Change files in your own area. If you need something in another area or the shared shell, ask that owner first.
- Keep the pixel-art style (see Design rules in `CLAUDE.md`).
- Dummy data only. Never commit real donor data or `.env.local`.

## The mascot (Doc)
**Locked: Doc's design.** The palette and frames in `src/components/Mascot.tsx` are final. Nobody changes them.

**Open: movements and face expressions.** You are welcome to add them:
- `src/components/mascot-extras.ts`: new frames and expressions. Use `variant("idle", [[x, y, "O"], ...])` to copy
  an approved frame and replace a few pixels (for example a different mouth), then show it with `<Mascot frame={...} />`.
- `src/components/TabMascot.tsx`: when and how Doc moves (new animations, reactions, sequences).
- `src/components/mascot.css`: motion styles.

Three layers protect the design:
1. **Hash lock.** `mascot.lock` stores a fingerprint of `Mascot.tsx`. `npm run build` runs `npm run mascot:check`
   first, so a changed design fails the build and cannot be deployed.
2. **Code owners.** `.github/CODEOWNERS` makes the project owner the reviewer for the locked files.
3. **CI check.** The "Mascot lock" GitHub Action fails any pull request that touches the locked files, unless the
   owner opened it.

Locked files: `src/components/Mascot.tsx`, `mascot.lock`, `scripts/mascot-lock.mjs`, `.github/CODEOWNERS`,
`.github/workflows/mascot-lock.yml`.

For the lock to hold against people with write access, the owner turns on once in GitHub (Settings, Branches, rule
for `main`): require a pull request before merging, require review from Code Owners, and require the
"Mascot lock" status check. Without that the lock catches accidents and failed builds, but a determined collaborator
could still merge around it.

Owner only, after an approved design change: run `npm run mascot:update`, then commit `Mascot.tsx` and `mascot.lock` together.
