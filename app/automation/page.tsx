"use client";

import { useState } from "react";
import { FileSpreadsheet, Calculator, Sparkles, Mail, ArrowRight, Play } from "lucide-react";
import Header from "@/components/Header";
import EmailStatusBadge from "@/components/EmailStatusBadge";
import { useHotelStore } from "@/store/useHotelStore";

const STEPS = [
  { icon: FileSpreadsheet, title: "Google Sheets", desc: "Pull latest weekly hotel data" },
  { icon: Calculator, title: "Calculate KPIs", desc: "Revenue, bookings, achievement rate, health score, tier" },
  { icon: Sparkles, title: "Generate AI Summary", desc: "GPT-4o-mini structured report per hotel" },
  { icon: Mail, title: "Send Email", desc: "Personalized report delivered to owner inbox" },
];

export default function AutomationPage() {
  const hotels = useHotelStore((s) => s.hotels);
  const hotelStates = useHotelStore((s) => s.hotelStates);
  const generateAllReports = useHotelStore((s) => s.generateAllReports);
  const sendAllReports = useHotelStore((s) => s.sendAllReports);
  const [running, setRunning] = useState(false);

  const runFullPipeline = async () => {
    setRunning(true);
    try {
      await generateAllReports();
      await sendAllReports();
    } finally {
      setRunning(false);
    }
  };

  return (
    <>
      <Header title="Automation" subtitle="Run the end-to-end weekly reporting pipeline" />

      <div className="bg-surface border border-border-subtle rounded-lg p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-semibold">Weekly AI Report Pipeline</h3>
          <button
            onClick={runFullPipeline}
            disabled={running || hotels.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-[13px] font-medium bg-accent text-white hover:bg-accent-hover transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Play className="w-3.5 h-3.5" />
            {running ? "Running…" : "Run Automation"}
          </button>
        </div>

        <div className="flex items-stretch gap-2 overflow-x-auto pb-2">
          {STEPS.map((step, i) => (
            <div key={step.title} className="flex items-center gap-2 shrink-0">
              <div className="bg-elevated border border-border rounded-md p-4 w-[200px]">
                <step.icon className="w-5 h-5 text-accent mb-2" />
                <div className="text-[13px] font-semibold mb-1">{step.title}</div>
                <div className="text-[11.5px] text-text-tertiary leading-relaxed">{step.desc}</div>
              </div>
              {i < STEPS.length - 1 && <ArrowRight className="w-4 h-4 text-text-tertiary shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-surface border border-border-subtle rounded-lg overflow-hidden">
        <div className="px-5 py-[18px] border-b border-border">
          <h3 className="text-[15px] font-semibold">Run Status by Hotel</h3>
        </div>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {["Hotel", "Status", "Sent To", "Sent At"].map((h) => (
                <th
                  key={h}
                  className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary px-4 py-3 text-left border-b border-border"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hotels.map((hotel) => {
              const hState = hotelStates[hotel.id];
              return (
                <tr key={hotel.id}>
                  <td className="px-4 py-3 border-b border-border-subtle text-[13.5px] font-medium">
                    {hotel.name}
                  </td>
                  <td className="px-4 py-3 border-b border-border-subtle">
                    <EmailStatusBadge status={hState?.emailStatus ?? "pending"} />
                  </td>
                  <td className="px-4 py-3 border-b border-border-subtle text-[13.5px] text-text-secondary">
                    {hState?.sentTo ?? "—"}
                  </td>
                  <td className="px-4 py-3 border-b border-border-subtle text-[13.5px] text-text-secondary">
                    {hState?.sentAt ? new Date(hState.sentAt).toLocaleString() : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
