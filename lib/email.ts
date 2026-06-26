import { Resend } from "resend";
import nodemailer from "nodemailer";
import { AiReport, HotelMetrics } from "./types";

/**
 * ── Email Automation ───────────────────────────────────────────────────
 *
 * Sends the AI-generated report to the hotel owner. For testing (per the
 * assignment spec), every email is redirected to TEST_EMAIL_OVERRIDE
 * instead of the hotel's real ownerEmail, so nothing goes out to a real
 * partner during development/grading.
 *
 * Resolution order:
 *   1. Resend (RESEND_API_KEY set)        — recommended, simplest setup
 *   2. Nodemailer/SMTP (SMTP_* vars set)  — fallback for any SMTP provider
 *   3. Simulated send (nothing set)       — resolves after a short delay so
 *      the full UI flow (Sending -> Sent) can still be demoed.
 */

export function emailProviderConfigured(): "resend" | "smtp" | "none" {
  if (process.env.RESEND_API_KEY) return "resend";
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) return "smtp";
  return "none";
}

export function resolveRecipient(hotel: HotelMetrics): string {
  return process.env.TEST_EMAIL_OVERRIDE || hotel.ownerEmail;
}

interface SendResult {
  ok: boolean;
  sentTo: string;
  provider: "resend" | "smtp" | "simulated" | "none";
  error?: string;
}

export async function sendHotelEmail(
  hotel: HotelMetrics,
  report: AiReport
): Promise<SendResult> {
  const to = resolveRecipient(hotel);
  const from = process.env.EMAIL_FROM || "HotelPulse AI <reports@hotelpulse.app>";
  const provider = emailProviderConfigured();

  try {
    if (provider === "resend") {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from,
        to,
        subject: report.emailSubject,
        text: report.emailBody,
      });
      if (error) throw new Error(error.message);
      return { ok: true, sentTo: to, provider: "resend" };
    }

    if (provider === "smtp") {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from,
        to,
        subject: report.emailSubject,
        text: report.emailBody,
      });
      return { ok: true, sentTo: to, provider: "smtp" };
    }

    // No provider configured: simulate the send so the dashboard flow
    // (Sending -> Sent) remains demoable without credentials.
    await new Promise((resolve) => setTimeout(resolve, 700));
    console.log(
      `[email] (simulated) Would send to ${to} | Subject: ${report.emailSubject}`
    );
    return { ok: true, sentTo: to, provider: "simulated" };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    console.error("[email] Send failed:", message);
    return { ok: false, sentTo: to, provider, error: message };
  }
}
