"use client";

import clsx from "clsx";
import { useHotelStore } from "@/store/useHotelStore";
import HealthRing from "./HealthRing";
import TierBadge from "./TierBadge";
import EmailStatusBadge from "./EmailStatusBadge";
import { formatCurrency } from "@/lib/constants";

export default function HotelTable({ compact = false }: { compact?: boolean }) {
  const hotels = useHotelStore((s) => s.hotels);
  const hotelStates = useHotelStore((s) => s.hotelStates);
  const selectedHotelId = useHotelStore((s) => s.selectedHotelId);
  const selectHotel = useHotelStore((s) => s.selectHotel);
  const generateReport = useHotelStore((s) => s.generateReport);
  const sendEmail = useHotelStore((s) => s.sendEmail);
  const sendAllReports = useHotelStore((s) => s.sendAllReports);
  const loading = useHotelStore((s) => s.loading);

  return (
    <div className="bg-surface border border-border-subtle rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-5 py-[18px] border-b border-border">
        <h2 className="text-[15px] font-semibold">Partner Hotels</h2>
        {!compact && (
          <button
            onClick={() => sendAllReports()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm text-[13px] font-medium bg-accent text-white hover:bg-accent-hover transition-all duration-150 active:scale-[0.97]"
          >
            Send All Reports
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse tabular-nums">
          <thead>
            <tr>
              {["Hotel", "Revenue", "Orders", "Health", "Tier", "Email"].map((h) => (
                <th
                  key={h}
                  className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary px-4 py-3 text-left border-b border-border whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && hotels.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-text-tertiary text-sm">
                  Loading hotel data…
                </td>
              </tr>
            )}
            {hotels.map((hotel) => {
              const hState = hotelStates[hotel.id];
              const isSelected = hotel.id === selectedHotelId;
              const status = hState?.emailStatus ?? "pending";

              return (
                <tr
                  key={hotel.id}
                  onClick={() => selectHotel(hotel.id)}
                  className={clsx(
                    "cursor-pointer transition-colors duration-150 hover:bg-[#f8f9fb]",
                    isSelected && "bg-accent-light"
                  )}
                >
                  <td className="px-4 py-3.5 border-b border-border-subtle text-[13.5px]">
                    <div className="font-medium">{hotel.name}</div>
                    {hotel.nameLocal && (
                      <div className="text-[11.5px] text-text-tertiary mt-0.5">{hotel.nameLocal}</div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle text-[13.5px] font-medium">
                    {formatCurrency(hotel.revenue)}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle text-[13.5px]">
                    {hotel.bookings}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle">
                    <HealthRing score={hotel.healthScore} />
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle">
                    <TierBadge tier={hotel.tier} />
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle">
                    <RowAction
                      status={status}
                      onGenerate={() => generateReport(hotel.id)}
                      onSend={() => sendEmail(hotel.id)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RowAction({
  status,
  onGenerate,
  onSend,
}: {
  status: string;
  onGenerate: () => void;
  onSend: () => void;
}) {
  if (status === "sent") return <EmailStatusBadge status="sent" />;
  if (status === "generating") return <EmailStatusBadge status="generating" />;
  if (status === "sending") return <EmailStatusBadge status="sending" />;

  if (status === "ready") {
    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onSend();
        }}
        className="px-2.5 py-1.5 text-xs font-medium rounded-sm bg-elevated border border-border hover:bg-[#e8e9ed] transition-all duration-150"
      >
        Send
      </button>
    );
  }

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onGenerate();
      }}
      className={clsx(
        "px-2.5 py-1.5 text-xs font-medium rounded-sm border transition-all duration-150",
        status === "failed"
          ? "bg-critical-bg border-critical/20 text-critical hover:bg-[#f8dada]"
          : "bg-elevated border-border hover:bg-[#e8e9ed]"
      )}
    >
      {status === "failed" ? "Retry" : "Generate"}
    </button>
  );
}
