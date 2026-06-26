"use client";

import Header from "@/components/Header";
import RevenueChart from "@/components/charts/RevenueChart";
import BookingsChart from "@/components/charts/BookingsChart";
import AchievementChart from "@/components/charts/AchievementChart";
import TierBadge from "@/components/TierBadge";
import { useHotelStore } from "@/store/useHotelStore";
import { formatCurrency } from "@/lib/constants";
import { HotelMetrics } from "@/lib/types";

export default function AnalyticsPage() {
  const hotels = useHotelStore((s) => s.hotels);
  const stats = useHotelStore((s) => s.stats);

  const byRevenue = [...hotels].sort((a, b) => a.revenueRank - b.revenueRank).slice(0, 5);
  const byBookings = [...hotels].sort((a, b) => a.bookingRank - b.bookingRank).slice(0, 5);

  return (
    <>
      <Header title="Analytics" subtitle="Portfolio-wide trends across revenue, bookings, and targets" />

      <div className="bg-surface border border-border-subtle rounded-lg p-5 mb-6">
        <h3 className="text-sm font-semibold mb-4">Achievement Rate by Hotel</h3>
        <AchievementChart hotels={hotels} />
        {stats && (
          <p className="text-xs text-text-tertiary mt-3">
            Portfolio median revenue: {formatCurrency(stats.revenueMedian)} · 75th percentile:{" "}
            {formatCurrency(stats.revenueP75)} · Median bookings: {stats.bookingMedian}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 items-start">
        <div className="bg-surface border border-border-subtle rounded-lg p-5">
          <h3 className="text-sm font-semibold mb-4">Revenue by Hotel</h3>
          <RevenueChart hotels={hotels} />
        </div>
        <div className="bg-surface border border-border-subtle rounded-lg p-5">
          <h3 className="text-sm font-semibold mb-4">Booking Distribution</h3>
          <BookingsChart hotels={hotels} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RankTable title="Top 5 by Revenue" rows={byRevenue} metricLabel="Revenue" metric={(h) => formatCurrency(h.revenue)} />
        <RankTable title="Top 5 by Bookings" rows={byBookings} metricLabel="Bookings" metric={(h) => String(h.bookings)} />
      </div>
    </>
  );
}

function RankTable({
  title,
  rows,
  metricLabel,
  metric,
}: {
  title: string;
  rows: HotelMetrics[];
  metricLabel: string;
  metric: (h: HotelMetrics) => string;
}) {
  return (
    <div className="bg-surface border border-border-subtle rounded-lg overflow-hidden">
      <div className="px-5 py-[18px] border-b border-border">
        <h3 className="text-[15px] font-semibold">{title}</h3>
      </div>
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary px-4 py-3 text-left border-b border-border">
              Hotel
            </th>
            <th className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary px-4 py-3 text-left border-b border-border">
              {metricLabel}
            </th>
            <th className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary px-4 py-3 text-left border-b border-border">
              Tier
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((h) => (
            <tr key={h.id}>
              <td className="px-4 py-3 border-b border-border-subtle text-[13.5px] font-medium">{h.name}</td>
              <td className="px-4 py-3 border-b border-border-subtle text-[13.5px] tabular-nums">{metric(h)}</td>
              <td className="px-4 py-3 border-b border-border-subtle">
                <TierBadge tier={h.tier} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
