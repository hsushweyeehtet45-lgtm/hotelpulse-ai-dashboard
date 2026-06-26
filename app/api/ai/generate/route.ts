import { NextResponse } from "next/server";
import { generateAiReport } from "@/lib/openai";
import { DashboardStats, HotelMetrics } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * POST /api/ai/generate
 * Body: { hotel: HotelMetrics, stats: DashboardStats }
 * Generates a single structured AI report for one hotel.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { hotel: HotelMetrics; stats: DashboardStats };
    if (!body?.hotel || !body?.stats) {
      return NextResponse.json({ error: "Missing hotel or stats" }, { status: 400 });
    }
    const report = await generateAiReport(body.hotel, body.stats);
    return NextResponse.json({ report });
  } catch (err) {
    console.error("[api/ai/generate] error:", err);
    return NextResponse.json({ error: "Failed to generate AI report" }, { status: 500 });
  }
}
