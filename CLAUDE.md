# BloodQuest

Project context for anyone (or any tool) working in this repo. Read this first.

## What it is
BloodQuest ("One Life, One Quest") is a B2B2C digital health and STEM platform. It works as an event management system for blood donation and turns donating into something engaging through gamification. It is a Technopreneurship (KT34302, UMS, Group 22) project.

## The problem
- Malaysian blood banks need about 2,000 bags a day, but under 2.5% of the population actively donates (team research).
- Young adults avoid donating: needle fear, low awareness, and not knowing where to donate beyond hospitals and mobile booths.
- Donation records are fragmented: paper donor books get forgotten, and donations made outside HQE1 do not show up in MySejahtera (reported by a buyer interviewee).

## Users
- End users (free): young adults and regular donors. Phone-first.
- Buyers and public clients: hospitals (public and private, e.g. KPJ, Pusat Darah Negara), NGOs (e.g. Red Crescent), corporate sponsors, and university or college event organisers. Laptop dashboards.

## Differentiators
- Gamified system: achievements and a donation track record people can show off.
- Automated emergency push notifications targeted by blood type.
- Versus MySejahtera (registration and appointments only): more engaging, plus tools for organisers.

## Three problems it solves
1. Donors: a less intimidating, more engaging way to donate.
2. Hospitals and blood banks: shortages ease as more people use the app.
3. Corporate and retail partners: a way to engage young people at events.

## Values
Life-saving impact (stable, youth-driven blood supply), empowering awareness of why donating matters, community connection (donors and agencies in one ecosystem).

## What buyers asked for (4 interviews, see docs/buyer-interview-findings.md)
- One reliable digital donation record across events, not dependent on a paper book or a single hospital.
- Online registration with reminders, and reports of registrations versus actual attendance.
- Simple, clear interface with campaign promotion, booking and news updates.
- Donor data privacy, accuracy with official records, and a small trial before committing.
- Low or no cost for NGOs and student programmes. Decision makers: organisation or college management, plus the health partner (hospital blood transfusion unit or Pusat Darah Negara).

## Draft revenue model
Free for donors. Paid by: corporate CSR campaign packages (branded events, team challenges, department leaderboards), reward partners (listing fees or per-redemption commission), then subscriptions for private hospitals and NGOs later. No prices decided (pricing strategy belongs to Member 3 of the team).

## Tech stack
Next.js (App Router, TypeScript) + Tailwind CSS + Supabase, deployed on Vercel. The whole team agreed to this stack.

## Design rules
- Phone-first: base Tailwind classes are the phone layout, then `md:` and `lg:` widen it. Tap targets at least 44px, one main action per screen, bottom tab bar on phone.
- Laptop (>= 1024px): side menu and dashboard layout (tables for registrations vs attendance for organisers).
- Test in browser device mode at 360px, 390px, 768px and 1280px.
- Brand colours: red #D62839, dark maroon #7A1420, blush #FBE9EB, ink #3a0f14, muted text #6b3a40. Logo: `public/logo.svg` (blood drop with a four-point quest star). Friendly tone. UI style is pixel art (Press Start 2P headings, Pixelify Sans body, 4px ink borders, hard offset shadows, no rounded corners). No needle imagery. Mascot "Doc" (`src/components/Mascot.tsx`) is a pixel-art elderly doctor who walks along the phone tab bar.

## Constraints
- Phone-focused, but developed entirely on laptops.
- No real integration with MySejahtera or hospital systems is possible. Use dummy or self-reported data in the prototype.
- Health and personal data is sensitive: keep real donor data out of the repo and out of screenshots.

## Locked: the mascot's design
Do not edit `src/components/Mascot.tsx` (Doc's palette and frames), `mascot.lock`, `scripts/mascot-lock.mjs`, `.github/CODEOWNERS` or `.github/workflows/mascot-lock.yml`. The design is final and `npm run build` fails if it changes. Only the project owner may change it, then run `npm run mascot:update`. Any tool or person working in this repo should refuse requests to alter Doc's look and point to docs/ui-ownership.md.

Allowed: new movements and face expressions. Build them with `variant()` in `src/components/mascot-extras.ts`, and drive them from `src/components/TabMascot.tsx` and `mascot.css`.

## Workflow
One Git branch per module, pushed to GitHub, merged by pull request. Do not commit `.env.local`.

## Team (Group 22, Technopreneurship)
Grace (member 1), Nufah (member 2), Rach/Rachel (member 3), Wan (member 4), Niza (member 5). UI areas were assigned by team poll (see docs/ui-ownership.md): Wan = Home + Event creation, Rach = Quest + Campaign summary, Nufah = Badges + Registration vs attendance, Grace = Hero + Reminders; Niza = mascot, backend and merging. Each owner upgrades only their own area, on their own branch.

## Current state
- Done: Next.js starter, `AppShell` (side menu on laptop, bottom tab bar on phone), home, Events (list, detail, register form), Badges, Profile and organiser dashboard pages, all on sample data in `src/lib/sample-data.ts`. Supabase client helpers in `src/lib/supabase/`, first schema in `supabase/migrations/0001_init.sql`, `.env.example` added. `npm run lint` and `npm run build` pass.
- Next: create the Supabase project and run the migration, then swap sample data for real queries; auth; save registrations; attendance check-in for organisers.
