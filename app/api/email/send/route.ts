import { NextResponse } from "next/server";
import { sendHotelEmail } from "@/lib/email";
import { AiReport, HotelMetrics } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * POST /api/email/send
 * Body: { hotel: HotelMetrics, report: AiReport }
 * Sends one personalized email (redirected to TEST_EMAIL_OVERRIDE if set).
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { hotel: HotelMetrics; report: AiReport };
    if (!body?.hotel || !body?.report) {
      return NextResponse.json({ error: "Missing hotel or report" }, { status: 400 });
    }

    const result = await sendHotelEmail(body.hotel, body.report);

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error || "Send failed" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      sentTo: result.sentTo,
      provider: result.provider,
      sentAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[api/email/send] error:", err);
    return NextResponse.json({ ok: false, error: "Failed to send email" }, { status: 500 });
  }
}
