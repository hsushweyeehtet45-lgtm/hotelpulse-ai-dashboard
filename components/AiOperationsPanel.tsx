"use client";

import { useMemo } from "react";
import { Sparkles, Send, RotateCw, ShieldAlert, TrendingUp, ListChecks } from "lucide-react";
import clsx from "clsx";
import { useHotelStore } from "@/store/useHotelStore";
import TierBadge from "./TierBadge";
import EmailStatusBadge from "./EmailStatusBadge";

export default function AiOperationsPanel() {
  const hotels = useHotelStore((s) => s.hotels);
  const selectedHotelId = useHotelStore((s) => s.selectedHotelId);
  const hotelStates = useHotelStore((s) => s.hotelStates);
  const generateReport = useHotelStore((s) => s.generateReport);
  const sendEmail = useHotelStore((s) => s.sendEmail);

  const hotel = useMemo(
    () => hotels.find((h) => h.id === selectedHotelId) ?? hotels[0],
    [hotels, selectedHotelId]
  );
  const hState = hotel ? hotelStates[hotel.id] : undefined;
  const report = hState?.aiReport ?? null;
  const status = hState?.emailStatus ?? "pending";

  if (!hotel) {
    return (
      <div className="bg-surface border border-border-subtle rounded-lg flex items-center justify-center text-text-tertiary text-sm p-10">
        Select a hotel to view AI insights.
      </div>
    );
  }

  const busy = status === "generating" || status === "sending";

  return (
    <div className="bg-surface border border-border-subtle rounded-lg flex flex-col max-h-[680px]">
      <div className="px-5 py-[18px] border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-semibold">AI Operations Center</h3>
        </div>
        <TierBadge tier={hotel.tier} />
      </div>

      <div className="px-5 py-2 border-b border-border-subtle text-[13px] text-text-secondary">
        <span className="font-medium text-text-primary">{hotel.name}</span>
        {hotel.nameLocal ? ` · ${hotel.nameLocal}` : ""}
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 text-[13px] text-text-secondary space-y-5">
        {!report && status !== "generating" && status !== "failed" && (
          <div className="text-center py-8">
            <p className="mb-4 text-text-tertiary">
              No AI report yet for this hotel. Generate one to see the executive
              summary, strengths, risks, and a ready-to-send email.
            </p>
            <button
              onClick={() => generateReport(hotel.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-[13px] font-medium bg-accent text-white hover:bg-accent-hover transition-all duration-150"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Generate AI Report
            </button>
          </div>
        )}

        {status === "generating" && !report && (
          <div className="text-center py-10 text-text-tertiary">
            <RotateCw className="w-5 h-5 mx-auto mb-3 animate-spin text-accent" />
            Generating AI report…
          </div>
        )}

        {status === "failed" && !report && (
          <div className="text-center py-8">
            <p className="text-critical mb-4 text-sm">{hState?.error || "Generation failed."}</p>
            <button
              onClick={() => generateReport(hotel.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-[13px] font-medium bg-critical-bg text-critical hover:bg-[#f8dada] transition-all duration-150"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Retry Generation
            </button>
          </div>
        )}

        {report && (
          <>
            <section>
              <SectionHeading icon={Sparkles} label="Executive Summary" />
              <p className="leading-relaxed">{report.executiveSummary}</p>
              <p className="text-xs text-text-tertiary mt-1.5">
                Confidence: {Math.round(report.confidence * 100)}%
                {report.source === "fallback" && " · template fallback (no OpenAI key set)"}
              </p>
            </section>

            <section>
              <SectionHeading icon={TrendingUp} label="Strengths" />
              <ul className="list-disc pl-4 space-y-1">
                {report.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </section>

            <section>
              <SectionHeading icon={ShieldAlert} label="Risks" />
              {report.risks.length > 0 ? (
                <ul className="list-disc pl-4 space-y-1">
                  {report.risks.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-text-tertiary">No significant risks flagged.</p>
              )}
            </section>

            <section>
              <SectionHeading icon={ListChecks} label="Recommendations" />
              <ul className="list-decimal pl-4 space-y-1">
                {report.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </section>

            <section>
              <SectionHeading icon={Send} label="Email Preview" />
              <div className="bg-elevated rounded-md p-3 mt-1">
                <div className="text-xs font-semibold text-text-primary mb-1.5">
                  {report.emailSubject}
                </div>
                <div className="text-[12.5px] whitespace-pre-wrap leading-relaxed text-text-secondary">
                  {report.emailBody}
                </div>
              </div>
            </section>
          </>
        )}
      </div>

      <div className="px-5 py-3.5 border-t border-border flex items-center justify-between">
        <EmailStatusBadge status={status} />
        <button
          onClick={() => sendEmail(hotel.id)}
          disabled={!report || busy || status === "sent"}
          className={clsx(
            "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm text-xs font-medium transition-all duration-150",
            !report || busy || status === "sent"
              ? "bg-elevated text-text-tertiary cursor-not-allowed"
              : "bg-accent text-white hover:bg-accent-hover active:scale-[0.97]"
          )}
        >
          <Send className="w-3.5 h-3.5" />
          {status === "sent" ? "Resend" : "Send Email"}
        </button>
      </div>
    </div>
  );
}

function SectionHeading({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1.5 mb-1.5">
      <Icon className="w-3.5 h-3.5 text-accent" />
      <h4 className="text-xs font-semibold uppercase tracking-wide text-text-primary">{label}</h4>
    </div>
  );
}
