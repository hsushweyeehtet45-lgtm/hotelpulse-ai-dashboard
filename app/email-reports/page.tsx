"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Send } from "lucide-react";
import clsx from "clsx";
import Header from "@/components/Header";
import EmailStatusBadge from "@/components/EmailStatusBadge";
import TierBadge from "@/components/TierBadge";
import { useHotelStore } from "@/store/useHotelStore";

export default function EmailReportsPage() {
  const hotels = useHotelStore((s) => s.hotels);
  const hotelStates = useHotelStore((s) => s.hotelStates);
  const generateReport = useHotelStore((s) => s.generateReport);
  const sendEmail = useHotelStore((s) => s.sendEmail);
  const sendAllReports = useHotelStore((s) => s.sendAllReports);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <>
      <Header title="Email Reports" subtitle="Preview, generate, and send personalized owner reports" />

      <div className="flex justify-end mb-4">
        <button
          onClick={() => sendAllReports()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-[13px] font-medium bg-accent text-white hover:bg-accent-hover transition-all duration-150"
        >
          <Send className="w-3.5 h-3.5" />
          Send All Reports
        </button>
      </div>

      <div className="space-y-3">
        {hotels.map((hotel) => {
          const hState = hotelStates[hotel.id];
          const report = hState?.aiReport;
          const status = hState?.emailStatus ?? "pending";
          const isOpen = expanded === hotel.id;

          return (
            <div key={hotel.id} className="bg-surface border border-border-subtle rounded-lg overflow-hidden">
              <button
                onClick={() => setExpanded(isOpen ? null : hotel.id)}
                className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[#f8f9fb] transition-colors duration-150 flex-wrap sm:flex-nowrap"
              >
                <div className="flex items-center gap-3">
                  <div>
                    <div className="font-medium text-[13.5px]">{hotel.name}</div>
                    <div className="text-[11.5px] text-text-tertiary">{hotel.ownerEmail}</div>
                  </div>
                  <TierBadge tier={hotel.tier} />
                </div>
                <div className="flex items-center gap-4">
                  <EmailStatusBadge status={status} />
                  {isOpen ? <ChevronUp className="w-4 h-4 text-text-tertiary" /> : <ChevronDown className="w-4 h-4 text-text-tertiary" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 border-t border-border-subtle pt-4">
                  {!report ? (
                    <div className="text-center py-6">
                      <p className="text-text-tertiary text-sm mb-3">No report generated yet.</p>
                      <button
                        onClick={() => generateReport(hotel.id)}
                        className="px-3.5 py-2 rounded-sm text-xs font-medium bg-elevated border border-border hover:bg-[#e8e9ed] transition-all duration-150"
                      >
                        Generate Report
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="bg-elevated rounded-md p-4 mb-4">
                        <div className="text-xs font-semibold mb-2">{report.emailSubject}</div>
                        <div className="text-[12.5px] whitespace-pre-wrap leading-relaxed text-text-secondary">
                          {report.emailBody}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-text-tertiary">
                          {hState?.sentAt
                            ? `Sent to ${hState.sentTo} at ${new Date(hState.sentAt).toLocaleString()}`
                            : "Not sent yet"}
                        </span>
                        <button
                          onClick={() => sendEmail(hotel.id)}
                          disabled={status === "sending" || status === "generating"}
                          className={clsx(
                            "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm text-xs font-medium transition-all duration-150",
                            status === "sending" || status === "generating"
                              ? "bg-elevated text-text-tertiary cursor-not-allowed"
                              : "bg-accent text-white hover:bg-accent-hover"
                          )}
                        >
                          <Send className="w-3.5 h-3.5" />
                          {status === "sent" ? "Resend" : "Send Email"}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
