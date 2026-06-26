"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import clsx from "clsx";
import Header from "@/components/Header";

interface SettingsStatus {
  googleSheetsConfigured: boolean;
  openAiConfigured: boolean;
  emailProvider: "resend" | "smtp" | "none";
  emailConfigured: boolean;
  testEmailOverride: string | null;
}

export default function SettingsPage() {
  const [status, setStatus] = useState<SettingsStatus | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  const rows = status
    ? [
        {
          label: "Google Sheets",
          configured: status.googleSheetsConfigured,
          detail: status.googleSheetsConfigured
            ? "Live weekly data is pulled from your configured spreadsheet."
            : "Not configured — using bundled demo data. Set GOOGLE_SHEETS_SPREADSHEET_ID and service account credentials in .env.local.",
        },
        {
          label: "OpenAI (GPT-4o-mini)",
          configured: status.openAiConfigured,
          detail: status.openAiConfigured
            ? "AI reports are generated live via the OpenAI API."
            : "Not configured — AI reports use a deterministic template fallback. Set OPENAI_API_KEY in .env.local.",
        },
        {
          label: "Email Delivery",
          configured: status.emailConfigured,
          detail: status.emailConfigured
            ? `Emails are sent via ${status.emailProvider === "resend" ? "Resend" : "SMTP"}.`
            : "Not configured — sends are simulated (logged to the server console). Set RESEND_API_KEY (recommended) or SMTP_* vars in .env.local.",
        },
      ]
    : [];

  return (
    <>
      <Header title="Settings" subtitle="Integration status for this environment" />

      <div className="bg-surface border border-border-subtle rounded-lg divide-y divide-border-subtle">
        {!status && (
          <div className="px-5 py-6 text-sm text-text-tertiary">Loading integration status…</div>
        )}
        {rows.map((row) => (
          <div key={row.label} className="px-5 py-5 flex items-start gap-3">
            {row.configured ? (
              <CheckCircle2 className="w-5 h-5 text-excellent shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-text-tertiary shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-[13.5px] font-medium flex items-center gap-2">
                {row.label}
                <span
                  className={clsx(
                    "text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded",
                    row.configured ? "bg-excellent-bg text-excellent" : "bg-elevated text-text-tertiary"
                  )}
                >
                  {row.configured ? "Connected" : "Demo Mode"}
                </span>
              </div>
              <p className="text-[12.5px] text-text-secondary mt-1 leading-relaxed">{row.detail}</p>
            </div>
          </div>
        ))}

        {status && (
          <div className="px-5 py-5">
            <div className="text-[13.5px] font-medium mb-1">Test Email Override</div>
            <p className="text-[12.5px] text-text-secondary leading-relaxed">
              {status.testEmailOverride
                ? `All outgoing emails are redirected to ${status.testEmailOverride} for testing.`
                : "No override set — emails would go to each hotel's own owner address. Set TEST_EMAIL_OVERRIDE in .env.local to redirect all sends to your own inbox while testing."}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
