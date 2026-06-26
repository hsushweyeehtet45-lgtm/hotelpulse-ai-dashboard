import { NextResponse } from "next/server";
import { googleSheetsConfigured } from "@/lib/googleSheets";
import { openAiConfigured } from "@/lib/openai";
import { emailProviderConfigured } from "@/lib/email";

export const dynamic = "force-dynamic";

/**
 * GET /api/settings
 * Read-only integration status for the Settings page — never returns
 * actual secret values, only whether each integration is configured.
 */
export async function GET() {
  const emailProvider = emailProviderConfigured();
  return NextResponse.json({
    googleSheetsConfigured: googleSheetsConfigured(),
    openAiConfigured: openAiConfigured(),
    emailProvider,
    emailConfigured: emailProvider !== "none",
    testEmailOverride: process.env.TEST_EMAIL_OVERRIDE || null,
  });
}
