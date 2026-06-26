import { NextResponse } from "next/server";
import { sendHotelEmail } from "@/lib/email";
import { AiReport, HotelMetrics } from "@/lib/types";

export const dynamic = "force-dynamic";

interface SendAllItem {
  hotel: HotelMetrics;
  report: AiReport;
}

/**
 * POST /api/email/send-all
 * Body: { items: { hotel: HotelMetrics, report: AiReport }[] }
 * Sends every report sequentially (small stagger to avoid provider rate
 * limits) and returns a per-hotel result map.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { items: SendAllItem[] };
    if (!body?.items?.length) {
      return NextResponse.json({ error: "Missing items" }, { status: 400 });
    }

    const results: Record<
      string,
      { ok: boolean; sentTo?: string; provider?: string; sentAt?: string; error?: string }
    > = {};

    for (const item of body.items) {
      const result = await sendHotelEmail(item.hotel, item.report);
      results[item.hotel.id] = result.ok
        ? {
            ok: true,
            sentTo: result.sentTo,
            provider: result.provider,
            sentAt: new Date().toISOString(),
          }
        : { ok: false, error: result.error || "Send failed" };
    }

    return NextResponse.json({ results });
  } catch (err) {
    console.error("[api/email/send-all] error:", err);
    return NextResponse.json({ error: "Failed to send reports" }, { status: 500 });
  }
}
