import { NextResponse } from "next/server";
import { generateAiReport } from "@/lib/openai";
import { DashboardStats, HotelMetrics } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * POST /api/ai/generate-all
 * Body: { hotels: HotelMetrics[], stats: DashboardStats }
 * Generates AI reports for every hotel in parallel and returns a map
 * keyed by hotel id.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { hotels: HotelMetrics[]; stats: DashboardStats };
    if (!body?.hotels?.length || !body?.stats) {
      return NextResponse.json({ error: "Missing hotels or stats" }, { status: 400 });
    }

    const results = await Promise.all(
      body.hotels.map(async (hotel) => {
        const report = await generateAiReport(hotel, body.stats);
        return [hotel.id, report] as const;
      })
    );

    const reports = Object.fromEntries(results);
    return NextResponse.json({ reports });
  } catch (err) {
    console.error("[api/ai/generate-all] error:", err);
    return NextResponse.json({ error: "Failed to generate AI reports" }, { status: 500 });
  }
}
