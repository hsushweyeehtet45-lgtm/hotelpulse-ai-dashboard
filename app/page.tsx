"use client";

import Header from "@/components/Header";
import KpiCard, { KpiCardAccent } from "@/components/KpiCard";
import HotelTable from "@/components/HotelTable";
import AiOperationsPanel from "@/components/AiOperationsPanel";
import RevenueChart from "@/components/charts/RevenueChart";
import BookingsChart from "@/components/charts/BookingsChart";
import { useHotelStore } from "@/store/useHotelStore";
import { formatCompactCurrency } from "@/lib/constants";

export default function DashboardPage() {
  const stats = useHotelStore((s) => s.stats);
  const hotels = useHotelStore((s) => s.hotels);
  const loadError = useHotelStore((s) => s.loadError);

  return (
    <>
      <Header
        title="Weekly Performance Dashboard"
        subtitle="Partner hotel performance at a glance"
      />

      {loadError && (
        <div className="mb-6 px-4 py-3 rounded-md bg-critical-bg text-critical text-sm">
          {loadError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard
          label="Gross Aggregate Revenue"
          value={stats ? formatCompactCurrency(stats.grossRevenue) : "—"}
          sub={`${stats?.activeHotels ?? 0} active hotels`}
        />
        <KpiCard
          label="Total Bookings"
          value={stats ? stats.totalBookings.toLocaleString() : "—"}
          sub="across all partners"
        />
        <KpiCard
          label="Average Achievement Rate"
          value={stats ? `${stats.avgAchievementRate}%` : "—"}
          sub="of weekly revenue target"
        />
        <KpiCardAccent
          label="Hotels Need Attention"
          value={stats ? String(stats.hotelsNeedingAttention) : "—"}
          sub="needs improvement or critical"
          tone={stats && stats.hotelsNeedingAttention > 0 ? "warning" : "neutral"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 mb-8">
        <HotelTable />
        <AiOperationsPanel />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 items-start">
        <div className="bg-surface border border-border-subtle rounded-lg p-5">
          <h3 className="text-sm font-semibold mb-4">Revenue by Hotel</h3>
          <RevenueChart hotels={hotels} />
        </div>
        <div className="bg-surface border border-border-subtle rounded-lg p-5">
          <h3 className="text-sm font-semibold mb-4">Booking Distribution</h3>
          <BookingsChart hotels={hotels} />
        </div>
      </div>
    </>
  );
}
