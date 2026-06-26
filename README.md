# HotelPulse AI

**Hotel Performance Intelligence Platform** — pulls weekly hotel performance
from Google Sheets, calculates KPIs, scores and tiers every property,
generates AI-written executive reports with GPT-4o-mini, and automates
personalized owner emails — all from one Next.js dashboard.

> Built to the spec in `HotelPulse_AI.pdf`, with the visual design rebuilt
> faithfully from `hotelpulse-dashboard.html` as real React components.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Recharts
- **Backend:** Next.js API Routes only — no separate server
- **Data:** Google Sheets API (`googleapis`), service-account auth
- **AI:** OpenAI `gpt-4o-mini`, Structured Outputs (strict JSON schema)
- **Email:** Resend (or any SMTP provider via Nodemailer)
- **State:** Zustand (client), stateless serverless API routes
- **Deployment:** Vercel or Netlify

## Demo Mode (zero setup)

Every external integration has a built-in fallback, so the app is fully
functional with **no API keys at all**:

| Integration     | If not configured...                                   |
|------------------|----------------------------------------------------------|
| Google Sheets    | Uses a bundled 10-hotel demo dataset                     |
| OpenAI           | Uses a deterministic template report generator           |
| Resend / SMTP    | Simulates the send (logs to console) after a short delay |

This means you can `npm install && npm run dev` right now and exercise the
entire pipeline — dashboard, AI report generation, email send/sent states —
before connecting any real services. The Settings page shows live status
for each integration.

## Getting Started

Requires **Node.js 22 or 24** (Active/Maintenance LTS as of mid-2026). Check with `node -v`; grab the latest LTS from [nodejs.org](https://nodejs.org) if needed.

```bash
npm install
cp .env.example .env.local   # fill in whichever integrations you have
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Connecting Real Services

### Google Sheets
1. Create a Google Cloud project → enable the **Google Sheets API**.
2. Create a **Service Account**, generate a JSON key.
3. Share your spreadsheet with the service account's `client_email` (Viewer).
4. Matches the real HotelPulse sheet's 5 columns (order/header-text tolerant — matched by keyword): `Hotel Name (local) | Hotel Name (English) | Revenue | Order | Owner Gmail`. There's no target-revenue column; Achievement Rate is computed against the portfolio's average revenue each week instead.
5. Set `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` in `.env.local`.

### OpenAI
Set `OPENAI_API_KEY`. Reports are generated with `gpt-4o-mini` using a
strict JSON schema (`response_format: json_schema`) so the shape is always
valid — no markdown fences, no parsing guesswork.

### Email
Pick one:
- **Resend** (recommended): set `RESEND_API_KEY` and `EMAIL_FROM`.
- **SMTP**: set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`.

For testing, set `TEST_EMAIL_OVERRIDE` to your own address — every email,
regardless of which hotel it's "for", is redirected there instead of the
hotel's real owner email.

## Project Structure

```
app/
  page.tsx                 Dashboard (KPIs, table, AI panel, charts)
  hotels/page.tsx           Full KPI breakdown per hotel
  analytics/page.tsx        Achievement / revenue / booking charts + rankings
  automation/page.tsx       Pipeline visualization + "Run Automation"
  email-reports/page.tsx    Per-hotel email preview, generate, send
  settings/page.tsx         Integration status (read-only)
  api/
    hotels/route.ts          GET   — fetch + calculate KPIs
    ai/generate/route.ts      POST  — generate one AI report
    ai/generate-all/route.ts  POST  — generate all AI reports
    email/send/route.ts        POST  — send one email
    email/send-all/route.ts    POST  — send all ready emails
    settings/route.ts          GET   — integration status
components/                 Sidebar, Header, table, AI panel, charts, badges
lib/
  types.ts                  Shared TypeScript types
  analytics.ts               KPI + health score + tier engine
  googleSheets.ts             Google Sheets fetch + fallback
  openai.ts                   AI report generation + fallback
  email.ts                     Resend/SMTP send + fallback
  mockData.ts                  Demo dataset
store/useHotelStore.ts       Zustand store (shared client state)
```

## Analytics Logic (summary — full detail in `DESIGN.md`)

- **Achievement Rate** = `revenue / portfolioAverageRevenue × 100` (the real sheet has no per-hotel target column, so the benchmark is the average revenue across active hotels that week)
- **Revenue / Booking Rank** = position when sorted descending across all hotels
- **Revenue per Booking** = `revenue / bookings`
- **Health Score** (0-100) = `50% × achievement (capped 150%) + 25% × revenue (vs. week's best) + 25% × bookings (vs. week's best)`; forced to `0` for zero-activity hotels
- **Performance Tier**: `critical` if zero revenue/bookings, else `excellent ≥80`, `good ≥60`, `needs_improvement ≥35`, else `critical`

## Email Automation States

`Pending → Generating → Ready → Sending → Sent` (or `Failed` at any async step).
Each hotel row tracks its own state independently; "Send All Reports" runs
generation for anything not yet generated, then sends everything in sequence.

## Deployment

Works out of the box on **Vercel** or **Netlify** — push to GitHub, import
the repo, add the same environment variables from `.env.local` to the
project's environment settings, and deploy. No build configuration needed.

## Design Write-Up

See [`DESIGN.md`](./DESIGN.md) for the full write-up on technology choices,
analytics logic, AI prompt design, and the email workflow.
