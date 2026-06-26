import OpenAI from "openai";
import { z } from "zod";
import { AiReport, DashboardStats, HotelMetrics } from "./types";
import { TIER_LABELS } from "./analytics";

/**
 * ── AI Report Generation ─────────────────────────────────────────────
 *
 * Calls OpenAI GPT-4o-mini with Structured Outputs (a strict JSON Schema)
 * so the response always matches the shape the dashboard renders — no
 * markdown fences, no missing fields, no manual regex-parsing of prose.
 *
 * If OPENAI_API_KEY is not set, generateAiReport() returns a deterministic,
 * template-based report instead of failing, so the rest of the pipeline
 * (preview, email automation, dashboard states) stays demoable without a
 * paid API key.
 */

const ReportSchema = z.object({
  tier: z.enum(["excellent", "good", "needs_improvement", "critical"]),
  confidence: z.number().min(0).max(1),
  executiveSummary: z.string(),
  strengths: z.array(z.string()),
  risks: z.array(z.string()),
  recommendations: z.array(z.string()),
  emailSubject: z.string(),
  emailBody: z.string(),
});

const JSON_SCHEMA = {
  name: "hotel_performance_report",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      tier: {
        type: "string",
        enum: ["excellent", "good", "needs_improvement", "critical"],
      },
      confidence: { type: "number" },
      executiveSummary: { type: "string" },
      strengths: { type: "array", items: { type: "string" } },
      risks: { type: "array", items: { type: "string" } },
      recommendations: { type: "array", items: { type: "string" } },
      emailSubject: { type: "string" },
      emailBody: { type: "string" },
    },
    required: [
      "tier",
      "confidence",
      "executiveSummary",
      "strengths",
      "risks",
      "recommendations",
      "emailSubject",
      "emailBody",
    ],
  },
} as const;

function buildPrompt(hotel: HotelMetrics, stats: DashboardStats): string {
  return `You are a senior hospitality partner-success analyst writing a weekly
performance brief for a hotel partner on the HotelPulse platform.

HOTEL DATA (this week):
- Name: ${hotel.name}${hotel.nameLocal ? ` (${hotel.nameLocal})` : ""}
- Revenue: NT$${hotel.revenue.toLocaleString()}
- Bookings: ${hotel.bookings}
- Weekly Benchmark (portfolio average revenue): NT$${hotel.targetRevenue.toLocaleString()}
- Achievement Rate: ${hotel.achievementRate}%
- Revenue per Booking: NT$${hotel.revenuePerBooking.toLocaleString()}
- Revenue Rank: #${hotel.revenueRank}
- Booking Rank: #${hotel.bookingRank}
- Computed Health Score: ${hotel.healthScore}/100
- Computed Performance Tier: ${TIER_LABELS[hotel.tier]}

PORTFOLIO CONTEXT (all partner hotels this week):
- Median Revenue: NT$${stats.revenueMedian.toLocaleString()}
- 75th Percentile Revenue: NT$${stats.revenueP75.toLocaleString()}
- Median Bookings: ${stats.bookingMedian}
- 75th Percentile Bookings: ${stats.bookingP75}
- Average Achievement Rate (portfolio): ${stats.avgAchievementRate}%

TASK:
Confirm the performance tier (use the computed tier "${hotel.tier}" unless the
data clearly contradicts it, and explain why), then write:
1. A 2-3 sentence executive summary explaining performance vs. the portfolio.
2. 2-4 concrete strengths (skip generic praise; cite the numbers).
3. 1-3 concrete risks or weaknesses (be honest; if revenue/bookings are zero,
   say so plainly and flag it as urgent).
4. 3-5 practical, specific business recommendations the owner can act on
   this week (avoid vague advice like "improve marketing"; name a concrete
   tactic e.g. "add a 2-night midweek bundle" or "refresh listing photos").
5. A warm, professional email subject line.
6. A full email body addressed to the hotel team, in the voice of a
   partner-success manager, that naturally incorporates the summary,
   strengths, risks, and recommendations. Sign off as "The HotelPulse
   Partner Team". Keep it concise — under 220 words.

Return ONLY the structured JSON described by the schema.`;
}

function fallbackReport(hotel: HotelMetrics, stats: DashboardStats): AiReport {
  const week = "this week";
  const revFmt = `NT$${hotel.revenue.toLocaleString()}`;
  const zeroActivity = hotel.revenue === 0 || hotel.bookings === 0;

  const strengths: string[] = [];
  const risks: string[] = [];
  const recommendations: string[] = [];
  let executiveSummary = "";

  if (zeroActivity) {
    executiveSummary = `${hotel.name} recorded no bookings ${week}, well below the portfolio median of NT$${stats.revenueMedian.toLocaleString()}. This needs immediate attention.`;
    risks.push("Zero revenue and zero bookings recorded this week.");
    risks.push("Listing may be inactive, unsynced, or facing a visibility issue.");
    recommendations.push("Schedule a 15-minute call with partner success this week.");
    recommendations.push("Verify the listing is live, bookable, and priced competitively.");
    recommendations.push("Check calendar sync and availability settings for blocking errors.");
  } else if (hotel.tier === "excellent") {
    executiveSummary = `${hotel.name} delivered an outstanding week with ${revFmt} in revenue (${hotel.achievementRate}% of the portfolio average) and ${hotel.bookings} bookings, ranking #${hotel.revenueRank} on revenue across the portfolio.`;
    strengths.push(`Revenue reached ${hotel.achievementRate}% of the portfolio average, well above the typical ${stats.avgAchievementRate}%.`);
    strengths.push(`Ranked #${hotel.revenueRank} on revenue and #${hotel.bookingRank} on bookings this week.`);
    strengths.push(`Revenue per booking of NT$${hotel.revenuePerBooking.toLocaleString()} indicates healthy pricing.`);
    risks.push("Sustained high demand can mask early signs of guest experience issues — monitor reviews closely.");
    recommendations.push("Introduce a midweek loyalty perk to convert one-time guests into repeat bookers.");
    recommendations.push("Test a premium room upsell at checkout to lift revenue per booking further.");
    recommendations.push("Document what's working this week to replicate it next month.");
  } else if (hotel.tier === "good") {
    executiveSummary = `${hotel.name} posted a solid week — ${revFmt} in revenue (${hotel.achievementRate}% of the portfolio average) across ${hotel.bookings} bookings — tracking close to the portfolio median.`;
    strengths.push(`Achievement rate of ${hotel.achievementRate}% is on pace with portfolio expectations.`);
    strengths.push(`${hotel.bookings} bookings keeps the property in the upper half of partner activity.`);
    risks.push(`Revenue per booking (NT$${hotel.revenuePerBooking.toLocaleString()}) has room to grow before hitting top-tier levels.`);
    recommendations.push("Bundle breakfast or late checkout to lift average booking value by 10-15%.");
    recommendations.push("Refresh 3-5 listing photos this week — updated photos typically lift click-through.");
    recommendations.push("A/B test a small midweek discount to convert browsers into bookers.");
  } else if (hotel.tier === "needs_improvement") {
    executiveSummary = `${hotel.name} is trending below the portfolio median this week, with ${revFmt} in revenue (${hotel.achievementRate}% of the portfolio average) and ${hotel.bookings} bookings.`;
    risks.push(`Achievement rate of ${hotel.achievementRate}% is below the portfolio average of ${stats.avgAchievementRate}%.`);
    risks.push(`Booking rank of #${hotel.bookingRank} suggests limited visibility or demand this week.`);
    recommendations.push("Refresh listing photos and description — properties that do this see meaningfully more clicks.");
    recommendations.push("Enable instant booking if it isn't already on to reduce drop-off.");
    recommendations.push("Run a limited-time midweek discount to rebuild booking volume.");
    recommendations.push("Book a 15-minute strategy call with the partner success team.");
  } else {
    executiveSummary = `${hotel.name} is in a critical state this week with ${revFmt} in revenue against a portfolio average of NT$${hotel.targetRevenue.toLocaleString()}.`;
    risks.push(`Revenue is at only ${hotel.achievementRate}% of the portfolio average.`);
    recommendations.push("Schedule an urgent strategy call with partner success.");
    recommendations.push("Audit pricing against comparable nearby properties.");
    recommendations.push("Confirm listing visibility and remove any availability blocks.");
  }

  const emailSubject = zeroActivity
    ? `Quick check-in on ${hotel.name} — no bookings this week`
    : `Your HotelPulse Weekly Report — ${TIER_LABELS[hotel.tier]} performance`;

  const emailBody = `Hi ${hotel.name}${hotel.nameLocal ? ` (${hotel.nameLocal})` : ""} team,

${executiveSummary}

What's working:
${strengths.length ? strengths.map((s) => `- ${s}`).join("\n") : "- N/A this week."}

What to watch:
${risks.map((r) => `- ${r}`).join("\n")}

Recommended next steps:
${recommendations.map((r, i) => `${i + 1}. ${r}`).join("\n")}

We're here to help — reply any time.

Best,
The HotelPulse Partner Team`;

  return {
    tier: hotel.tier,
    confidence: 0.6,
    executiveSummary,
    strengths: strengths.length ? strengths : ["No standout strengths recorded this week."],
    risks,
    recommendations,
    emailSubject,
    emailBody,
    generatedAt: new Date().toISOString(),
    source: "fallback",
  };
}

export function openAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export async function generateAiReport(
  hotel: HotelMetrics,
  stats: DashboardStats
): Promise<AiReport> {
  if (!openAiConfigured()) {
    return fallbackReport(hotel, stats);
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a precise hospitality data analyst. Always return valid JSON matching the provided schema. Be specific and numbers-driven, never generic.",
        },
        { role: "user", content: buildPrompt(hotel, stats) },
      ],
      response_format: {
        type: "json_schema",
        json_schema: JSON_SCHEMA,
      },
      temperature: 0.4,
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) throw new Error("Empty response from OpenAI");

    const parsed = ReportSchema.parse(JSON.parse(raw));

    return {
      ...parsed,
      generatedAt: new Date().toISOString(),
      source: "openai",
    };
  } catch (err) {
    console.error("[openai] Falling back to template report:", err);
    return fallbackReport(hotel, stats);
  }
}
