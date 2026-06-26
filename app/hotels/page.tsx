"use client";

import Header from "@/components/Header";
import HealthRing from "@/components/HealthRing";
import TierBadge from "@/components/TierBadge";
import { useHotelStore } from "@/store/useHotelStore";
import { formatCurrency } from "@/lib/constants";

export default function HotelsPage() {
  const hotels = useHotelStore((s) => s.hotels);
  const loading = useHotelStore((s) => s.loading);

  return (
    <>
      <Header title="Hotels" subtitle="Full KPI breakdown for every partner property" />

      <p className="text-xs text-text-tertiary mb-4 -mt-2">
        &ldquo;Portfolio Avg&rdquo; is this week&rsquo;s average revenue across active
        hotels — used as the benchmark for Achievement Rate, since the source sheet has no
        per-hotel target column.
      </p>

      <div className="bg-surface border border-border-subtle rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse tabular-nums">
            <thead>
              <tr>
                {[
                  "Hotel",
                  "Revenue",
                  "Portfolio Avg",
                  "Achievement",
                  "Bookings",
                  "Rev / Booking",
                  "Rev Rank",
                  "Booking Rank",
                  "Health",
                  "Tier",
                ].map((h) => (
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
                  <td colSpan={10} className="px-4 py-10 text-center text-text-tertiary text-sm">
                    Loading hotel data…
                  </td>
                </tr>
              )}
              {hotels.map((hotel) => (
                <tr key={hotel.id} className="hover:bg-[#f8f9fb] transition-colors duration-150">
                  <td className="px-4 py-3.5 border-b border-border-subtle text-[13.5px]">
                    <div className="font-medium">{hotel.name}</div>
                    {hotel.nameLocal && (
                      <div className="text-[11.5px] text-text-tertiary mt-0.5">{hotel.nameLocal}</div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle text-[13.5px] font-medium">
                    {formatCurrency(hotel.revenue)}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle text-[13.5px] text-text-secondary">
                    {formatCurrency(hotel.targetRevenue)}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle text-[13.5px]">
                    <span
                      className={
                        hotel.achievementRate >= 100
                          ? "text-excellent font-medium"
                          : hotel.achievementRate >= 70
                          ? "text-warning font-medium"
                          : "text-critical font-medium"
                      }
                    >
                      {hotel.achievementRate}%
                    </span>
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle text-[13.5px]">
                    {hotel.bookings}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle text-[13.5px]">
                    {formatCurrency(hotel.revenuePerBooking)}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle text-[13.5px] text-text-secondary">
                    #{hotel.revenueRank}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle text-[13.5px] text-text-secondary">
                    #{hotel.bookingRank}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle">
                    <HealthRing score={hotel.healthScore} />
                  </td>
                  <td className="px-4 py-3.5 border-b border-border-subtle">
                    <TierBadge tier={hotel.tier} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
