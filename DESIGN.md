# HotelPulse AI — Design Write-Up

## 1. Technology Choices

**Next.js (App Router) + TypeScript.** The spec calls for "Next.js API
Routes only, no separate Python backend," which means the framework needs
to comfortably own both the UI and the data/AI/email orchestration. The App
Router's route handlers (`app/api/**/route.ts`) map cleanly onto the five
operations the product needs (fetch hotels, generate one report, generate
all reports, send one email, send all emails), and TypeScript keeps the
shape of hotel/report/status data consistent between the server and the
client — important once AI-generated JSON and email state are flowing
through several layers.

**Tailwind CSS, mapped to the original design tokens.** Rather than
re-deriving a palette, the CSS variables from the approved
`hotelpulse-dashboard.html` mockup (`--accent`, `--excellent`,
`--bg-sidebar`, the radii, the shadows) were copied verbatim into
`app/globals.css` and exposed as Tailwind color/radius tokens in
`tailwind.config.ts`. That means every component uses normal utility
classes (`bg-surface`, `text-text-tertiary`, `rounded-lg`) while the actual
pixel values stay pinned to the approved design — no drift, and no need to
hand-roll a parallel CSS file.

**Recharts over Chart.js.** The spec's tech stack section explicitly
names Recharts. It's also a more natural fit for React/Next than a
canvas-based, imperatively-initialized library — no manual `useEffect`
lifecycle to mount/destroy chart instances on route change, which the
original vanilla-JS mockup had to do manually.

**Zustand for client state.** The dashboard, hotels, analytics, automation,
and email-reports pages all need to share the same hotel list, AI reports,
and per-hotel email status — selecting a hotel on the dashboard should stay
selected if you navigate to Email Reports, for instance. Zustand gives a
single small store (`store/useHotelStore.ts`) without the boilerplate of
Context + reducer wiring, and without pulling in a heavier data-fetching
library for what is fundamentally a handful of fetch calls.

**Provider abstraction with graceful fallbacks.** Every external
integration — Google Sheets, OpenAI, email — is wrapped in a function that
checks whether the relevant environment variables are set, and falls back
to a deterministic alternative if not (bundled mock data, a template-based
report generator, a simulated send). This was a deliberate choice: an
assignment reviewer should be able to clone the repo and see the entire
pipeline work immediately, without provisioning a Google Cloud service
account or paying for OpenAI calls just to confirm the UI and state machine
are correct. Wiring in real credentials swaps the implementation in,
nothing in the UI layer changes.

## 2. Analytics Logic

All KPI math lives in one pure function, `calculateMetrics()` in
`lib/analytics.ts`, so it's easy to reason about and unit test in
isolation from the UI or the AI layer.

- **Revenue / Bookings** — taken directly from the sheet row.
- **Achievement Rate** — `revenue ÷ weeklyBenchmark × 100`, rounded to one
  decimal. This was the one KPI the spec named without defining a formula,
  and the real spreadsheet (confirmed once the actual data was shared) has
  no target-revenue column at all — just hotel name, revenue, orders, and
  owner email. Rather than inventing a column that doesn't exist in the
  source of truth, the engine computes its own weekly benchmark: the
  average revenue across active hotels that week. A hotel exactly at the
  portfolio average scores 100%; this is exposed on each `HotelMetrics` row
  as `targetRevenue` (same value for every hotel in a given week) so the UI
  and AI prompt have a concrete number to compare against without needing
  any manual target-setting in the sheet.
- **Revenue Rank / Booking Rank** — hotels sorted descending on each metric
  across the *entire* portfolio (not just active ones), so a zero-activity
  hotel still gets a (last-place) rank rather than disappearing from the
  comparison.
- **Revenue per Booking** — `revenue ÷ bookings`, a quick read on pricing
  health independent of volume.
- **Health Score (0–100)** — a single number the dashboard can render as a
  ring and sort/filter on, blended as:
  - 50% — achievement rate, capped at 150% of the benchmark (so one hotel
    running 3x the portfolio average doesn't make every other hotel's
    score meaningless)
  - 25% — revenue, scaled against this week's best performer
  - 25% — bookings, scaled against this week's best performer
  - A hotel with **zero revenue and zero bookings** scores exactly `0` —
    there's no data to credit it for, and it should visually stand out.
- **Performance Tier** — derived from the health score (`≥80` excellent,
  `≥60` good, `≥35` needs improvement, else critical), with one override:
  any hotel with zero revenue *or* zero bookings is forced to `critical`
  regardless of score, since "no activity at all" is a distinct, more
  urgent situation than "low activity."

Portfolio context (median/75th-percentile revenue and bookings) is computed
once per fetch and reused both by the dashboard's analytics charts and by
the AI prompt below, so the AI is always comparing a hotel against the
*same* numbers the dashboard is showing.

## 3. AI Prompt Design

`lib/openai.ts` calls `gpt-4o-mini` with OpenAI's **Structured Outputs**
(`response_format: { type: "json_schema", strict: true }`) rather than
asking for free-text and parsing it after the fact. The schema mirrors the
spec's required fields exactly — `tier`, `confidence`, `executiveSummary`,
`strengths`, `risks`, `recommendations`, `emailSubject`, `emailBody` — so a
malformed or partial response simply can't reach the UI.

The prompt itself is built from real numbers, not vibes: it hands the
model the hotel's revenue, bookings, target, achievement rate, revenue per
booking, both ranks, the computed health score/tier, *and* the portfolio's
median/75th-percentile revenue and bookings. The instructions explicitly
ask the model to:

1. Confirm (or, if the data clearly disagrees, gently revise) the
   already-computed tier, and explain *why* — this satisfies the spec's
   requirement that the AI "explain why the hotel belongs in its
   performance tier," while keeping the deterministic tier as the source
   of truth the AI reasons *about* rather than re-deriving from scratch.
2. Cite concrete numbers in strengths/risks rather than generic praise or
   vague concern.
3. Give recommendations that name a specific tactic ("add a 2-night
   midweek bundle") instead of platitudes ("improve marketing").
4. Write the actual owner email in the voice of a partner-success manager,
   under ~220 words, signed off consistently.

If `OPENAI_API_KEY` isn't set, `fallbackReport()` generates the same
shape using simple template logic keyed off the tier (closely modeled on
the message generator in the original mockup, extended to also produce
structured strengths/risks/recommendations lists). The UI marks these
fallback reports with a small "template fallback" note next to the
confidence score, so it's never ambiguous which mode produced a given
report.

## 4. Email Automation Workflow

Each hotel's email has an independent state machine:

```
Pending → Generating → Ready → Sending → Sent
                ↘                  ↘
                Failed            Failed
```

- **Pending** — no AI report yet.
- **Generating** — `/api/ai/generate` (or `/generate-all`) in flight.
- **Ready** — report received; subject/body are previewable in the AI
  Operations Center and the Email Reports page; "Send" becomes available.
- **Sending** — `/api/email/send` (or `/send-all`) in flight.
- **Sent** — delivered; the panel shows recipient + timestamp and the
  button becomes "Resend."
- **Failed** — surfaced with the underlying error message and a retry
  button, at either the generation or send step.

"Send All Reports" (present on the Dashboard, Hotels-table header, and
Email Reports page) generates any reports that aren't ready yet, then
sends every report that hasn't already been sent — so it's safe to click
repeatedly without re-sending or re-billing for hotels already at `Sent`.

For testing, every send is redirected via `TEST_EMAIL_OVERRIDE` to a single
inbox regardless of the hotel's real `ownerEmail`, exactly as the spec
requires — the recipient shown in the UI and the one actually used by
`lib/email.ts` are always the override address when it's set, so there's
no risk of accidentally emailing a real partner during development.
