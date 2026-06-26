import { NextResponse } from "next/server";
import { fetchHotelData } from "@/lib/googleSheets";
import { calculateMetrics } from "@/lib/analytics";

export const dynamic = "force-dynamic";

/**
 * GET /api/hotels
 * Pulls the latest weekly rows from Google Sheets (or mock data if not
 * configured), runs the analytics engine, and returns hotels + portfolio
 * stats ready for the dashboard.
 */
export async function GET() {
  try {
    const { rows, source } = await fetchHotelData();
    const { hotels, stats } = calculateMetrics(rows);
    stats.dataSource = source;

    return NextResponse.json({ hotels, stats });
  } catch (err) {
    console.error("[api/hotels] error:", err);
    return NextResponse.json(
      { error: "Failed to load hotel data" },
      { status: 500 }
    );
  }
}
