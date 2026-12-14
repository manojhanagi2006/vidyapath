# VidyāPath

> **"Every opportunity that fits you, in one place."**

VidyāPath is a privacy-first student opportunity-matching platform for India. It helps students discover scholarships, entrance exams, and welfare schemes across Central, State, Private, and CSR portals using one local-first profile.

---

## Problem
Students across India miss lakhs of rupees in scholarships and key entrance exam windows because information is scattered across 100+ government, state, private, and CSR websites—each with different eligibility rules buried in PDFs.

## Solution
1. **Build one private profile** (education, marks/CGPA, personal, family) stored strictly in `localStorage`.
2. **Transparent deterministic matching** groups opportunities into *Likely match*, *Possible match (add info to confirm)*, and *Closing soon*, explaining every single criterion.
3. **Actionable planning** with document readiness checklists, `.ics` calendar deadline reminders, and direct links to official portals.

---

## Screenshots (Placeholders)
- `docs/screenshots/landing.png` — Landing page (EN / हिंदी + Dark Mode)
- `docs/screenshots/dashboard.png` — Dashboard with Likely / Possible / Closing Soon groups
- `docs/screenshots/detail.png` — Opportunity detail with per-criterion checklist & nudges
- `docs/screenshots/my-plan.png` — My Plan tracker with document readiness

---

## Architecture
- **Frontend**: React 19 + TypeScript (strict) + Vite + Tailwind CSS v4 + React Router + Zustand + Framer Motion + `lucide-react`
- **Backend**: Node.js + Express API in `server/`
- **Database**: PostgreSQL; opportunity data is served from the database. Student profiles and personal plans remain in browser `localStorage`.
- **Initial seed data**: `src/data/opportunities.ts`; database seed does not overwrite existing entries.

## Backend setup (local)

You need Node.js and a PostgreSQL database. Open a PowerShell terminal in the project folder.

1. Configure and start the backend:
   ```powershell
   cd server
   Copy-Item .env.example .env
   # Edit .env: set DATABASE_URL, PGSSL, and a long random ADMIN_API_TOKEN
   npm.cmd install
   npm.cmd run migrate
   npm.cmd run seed
   npm.cmd run dev
   ```
   The API listens on `http://localhost:4000`. Keep this terminal running.
2. Open a second PowerShell terminal in the project folder (the parent of `server`) and start the frontend:
   ```powershell
   npm.cmd install
   npm.cmd run dev
   ```
   Open the Vite URL it prints (normally `http://localhost:5173`). Vite proxies `/api` calls to the backend.

### Listing workflow

- The website loads published opportunities from `GET /api/opportunities`; existing matching rules still run in `src/lib/match.ts`.
- If the API is unavailable, the UI clearly falls back to the bundled demo dataset. Do not treat demo data as currently verified.
- Providers use **Submit an opportunity** (`/submit`). The form requires an official application link and a source page; records are saved as `pending_review` and remain hidden from public search.
- An administrator opens `/admin`, enters the `ADMIN_API_TOKEN` from `server/.env`, checks the source and details, and approves or rejects the item. Approval marks the entry verified and publishes it.
- Public endpoints are `GET /api/health`, `GET /api/opportunities`, and `GET /api/opportunities/:id`. Admin endpoints are `GET /api/admin/submissions` and `PATCH /api/admin/submissions/:id` with `{ "action": "approve" | "reject" }`.
- Do not put the admin token, database URL, or any provider API credentials in `VITE_*` frontend variables. Use HTTPS, a strong secret, backups, and a specific `FRONTEND_ORIGIN` before deployment. The token-based MVP admin needs a proper identity/login system before public production use.
- No automatic scraping/feed importer is included. Add a source only when it provides an approved API/feed or permission; imported listings should enter the same review queue.

### Database and privacy notes

The migration is `server/schema.sql`. It stores opportunity metadata and provider contact email for review; it does not store student profiles or plan data. The starter seed creates the existing bundled opportunity set as published demo listings with `is_verified=false`; check and correct those listings before treating them as verified production content. `lastVerified` and `lastCheckedAt` are retained in the API data shape for transparency.
- **Matching Engine**: `src/lib/match.ts` (pure TypeScript function) + `src/lib/match.test.ts` (18 Vitest unit tests)
- **i18n**: `src/i18n/translations.ts` (English & Hindi toggle, extensible to Kannada, Tamil, Marathi, etc.)

---

## How Matching Works
`evaluateOpportunity(opportunity, profile, referenceDate)` evaluates every criterion independently as `match`, `mismatch`, or `unknown`:
- **Likely match**: All criteria match and the deadline has not passed.
- **Possible match**: Zero mismatches, but one or more fields are skipped, marked `"Prefer not to say"`, or overlap an income band boundary (e.g., `₹2–4L` against a `₹2.5L` cap).
- **Not matched**: At least one hard criterion is a mismatch (shown in a collapsible *"Not matched (Why not?)"* section).
- **Closed**: Deadline is in the past (shown dimmed).

A sortable `score = matchedCount / totalCriteria` is computed strictly for ordering and is **never** presented as a probability.

---

## Frontend commands
Run these from the project root:

```powershell
npm.cmd install
npm.cmd run dev
```

## Backend commands
Run these from the `server` folder:

```powershell
cd server
npm.cmd install
npm.cmd run migrate
npm.cmd run seed
npm.cmd run dev
```

### Run Tests, Lint & Production Build
Run these from the project root:

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

The static frontend can be deployed to Vercel or Netlify, but the API and PostgreSQL database must also be deployed and configured. Set `VITE_API_URL` to the API's public HTTPS origin when frontend and backend use different domains; configure the backend `FRONTEND_ORIGIN` to the frontend origin.

---

## How to Add an Opportunity
For new live entries, use **Submit an opportunity** and review it at `/admin`. To change the initial seed dataset, add a typed `Opportunity` object to `src/data/opportunities.ts` and run the backend seed command. The type supports:
- `id`, `name`, `providerName`, `providerType` (`central | state | private | csr`), `opportunityType` (`scholarship | exam | scheme | internship | job`)
- `benefitSummary`, `benefitAmountAnnual`, `deadline` (`YYYY-MM-DD` or `'rolling'`)
- `officialUrl` (must be a real official portal URL) and `lastVerified` (`YYYY-MM-DD`)
- `verifyDetailsNote: true` if dates/caps change annually
- `documents`, `howToApply`, and structured `criteria`

---

## Verification Note (Required Before Production Launch)
The starter entries in `src/data/opportunities.ts` are demo listings and are seeded as unverified. Before a public launch, a human reviewer must re-verify annual closing dates, exact income ceilings, and portal deep-links for:
- **Central / NSP / AICTE / UGC / KSB / DST**: `nsp-csss`, `aicte-pragati`, `aicte-saksham`, `aicte-swanath`, `inspire-she`, `pmss-defence`, `nsp-post-matric-sc`, `nsp-nmms`, `nsp-minority-post-matric`, `pm-yasasvi-obc`, `central-pmrf`, `central-ugc-ishan-uday`, `central-farmer-ward-icar`, `central-nabard-rural`
- **State Portals**: `ka-ssp-obc`, `ka-vidyasiri`, `ka-fee-reimbursement-obc` (Karnataka), `mh-mahadbt-obc`, `mh-rajarshi-shahu` (Maharashtra), `tn-pudhumai-penn`, `tn-bc-mbc-scholarship` (Tamil Nadu), `up-post-matric` (Uttar Pradesh), `wb-svmcm`, `wb-oasis` (West Bengal)
- **Entrance Exams**: `exam-jee-main`, `exam-gate`, `exam-cuet-ug`, `exam-neet-ug`, `exam-cat`
- **Private & CSR**: `csr-reliance-ug`, `csr-hdfc-parivartan`, `csr-infosys-stem`, `csr-tata-pankh`, `priv-ffe-india`, `csr-kotak-kanya`, `csr-ongc-scholarship`, `csr-sbi-asha`, `priv-vidyasaarathi-nsdl`, `priv-jn-tata-endowment`, `csr-loreal-women-science`, `priv-azim-premji-fellowship`, `priv-santoor-women`

---

## 2-Minute Demo Script
1. **0:00 – 0:20 (Landing Page)**: Show the hero problem statement, bilingual toggle (EN ↔ हिंदी), and click **"Try demo profile"** (loads Aarav K.: 2nd-year B.Tech CSE, Karnataka, OBC, 78%, ₹2–4L income).
2. **0:20 – 0:50 (Dashboard)**: Point out the header summary (*"X opportunities may match you, Y close within 14 days"*), the *"You'd have missed..."* insight, and the *Closing soon*, *Likely match*, *Possible match*, and *Not matched (Why not?)* groups.
3. **0:50 – 1:20 (Detail Page)**: Open **Karnataka Fee Concession** or **PM-USP Central Sector Scholarship**. Show the per-criterion ✔ / ✖ / ? checklist, the *"You may be eligible"* disclaimer, **"Add reminder (.ics)"**, and **"Apply on official website ↗"**.
4. **1:20 – 1:45 (My Plan & Profile)**: Tick 2 required documents, open **My Plan** to show the stage selector and document-readiness bar, then briefly visit **My Profile** to show *"Why we ask this"*, JSON export, and *"Delete my data"*.
5. **1:45 – 2:00 (Pitch)**: Open `/pitch` to highlight the post-hackathon roadmap (WhatsApp/SMS alerts, provider feeds, regional languages).
