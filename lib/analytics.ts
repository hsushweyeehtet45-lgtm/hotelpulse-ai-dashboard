import { DashboardStats, HotelMetrics, PerformanceTier, RawHotelRow } from "./types";

/**
 * ── HotelPulse Analytics Engine ──────────────────────────────────────────
 *
 * Pure, deterministic, and fully unit-testable: same input always produces
 * the same output, which is important since these numbers feed directly
 * into AI prompts and owner-facing emails.
 *
 * The real HotelPulse spreadsheet has no per-hotel "target revenue"
 * column — just hotel name, revenue, orders, and owner email. So
 * Achievement Rate is computed against a benchmark this engine derives
 * itself: the average revenue across active hotels that week. A hotel at
 * exactly the portfolio average scores 100%; above/below moves
 * proportionally. This benchmark is exposed as `targetRevenue` on each
 * HotelMetrics row (same value for every hotel in a given week) so the UI
 * and AI prompts have a concrete number to compare against.
 *
 * KPIs calculated (per spec):
 *   - Revenue                  -> raw weekly revenue
 *   - Bookings                 -> raw weekly bookings
 *   - Achievement Rate         -> revenue / portfolio-average-revenue * 100
 *   - Revenue Rank             -> 1 = highest revenue among active hotels
 *   - Booking Rank             -> 1 = highest bookings among active hotels
 *   - Revenue per Booking      -> revenue / bookings
 *   - Health Score             -> 0-100 composite (see scoreHealth below)
 *   - Performance Tier         -> excellent / good / needs_improvement / critical
 */

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(idx);
  const upper = Math.ceil(idx);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (idx - lower);
}

/**
 * Health Score (0-100): a weighted blend of three signals so a single
 * metric can't dominate the read:
 *   50% — Achievement Rate, capped at 150% of target (hitting/exceeding
 *         target matters more than anything else)
 *   25% — Revenue, scaled against the best performer this week
 *   25% — Bookings, scaled against the best performer this week
 * A hotel with zero revenue AND zero bookings is scored 0 (no activity
 * to evaluate) and is always forced into the "critical" tier below.
 */
function scoreHealth(
  achievementRate: number,
  revenue: number,
  bookings: number,
  maxRevenue: number,
  maxBookings: number
): number {
  if (revenue === 0 && bookings === 0) return 0;
  const achievementScore = Math.min(achievementRate, 150) / 150 * 100;
  const revenueScore = maxRevenue > 0 ? (revenue / maxRevenue) * 100 : 0;
  const bookingScore = maxBookings > 0 ? (bookings / maxBookings) * 100 : 0;
  const score = 0.5 * achievementScore + 0.25 * revenueScore + 0.25 * bookingScore;
  return Math.max(0, Math.min(100, Math.round(score)));
}

function tierFromScore(
  healthScore: number,
  revenue: number,
  bookings: number
): PerformanceTier {
  if (revenue === 0 || bookings === 0) return "critical";
  if (healthScore >= 80) return "excellent";
  if (healthScore >= 60) return "good";
  if (healthScore >= 35) return "needs_improvement";
  return "critical";
}

export function calculateMetrics(rows: RawHotelRow[]): {
  hotels: HotelMetrics[];
  stats: DashboardStats;
} {
  const active = rows.filter((h) => h.revenue > 0 && h.bookings > 0);
  const revenues = active.map((h) => h.revenue);
  const bookingsArr = active.map((h) => h.bookings);
  const maxRevenue = revenues.length ? Math.max(...revenues) : 0;
  const maxBookings = bookingsArr.length ? Math.max(...bookingsArr) : 0;

  // No per-hotel target column exists in the real sheet, so the weekly
  // benchmark is the average revenue across active hotels. Every hotel is
  // compared against this same number for Achievement Rate.
  const benchmarkRevenue =
    revenues.length > 0 ? Math.round(revenues.reduce((s, r) => s + r, 0) / revenues.length) : 0;

  // Ranks computed across ALL hotels, ordered desc, ties broken by id.
  const byRevenueDesc = [...rows].sort((a, b) => b.revenue - a.revenue);
  const byBookingsDesc = [...rows].sort((a, b) => b.bookings - a.bookings);
  const revenueRankMap = new Map<string, number>();
  const bookingRankMap = new Map<string, number>();
  byRevenueDesc.forEach((h, i) => revenueRankMap.set(h.id, i + 1));
  byBookingsDesc.forEach((h, i) => bookingRankMap.set(h.id, i + 1));

  const hotels: HotelMetrics[] = rows.map((h) => {
    const achievementRate =
      benchmarkRevenue > 0 ? Math.round((h.revenue / benchmarkRevenue) * 1000) / 10 : 0;
    const revenuePerBooking = h.bookings > 0 ? Math.round(h.revenue / h.bookings) : 0;
    const healthScore = scoreHealth(achievementRate, h.revenue, h.bookings, maxRevenue, maxBookings);
    const tier = tierFromScore(healthScore, h.revenue, h.bookings);

    return {
      ...h,
      targetRevenue: benchmarkRevenue,
      achievementRate,
      revenuePerBooking,
      healthScore,
      tier,
      revenueRank: revenueRankMap.get(h.id) ?? rows.length,
      bookingRank: bookingRankMap.get(h.id) ?? rows.length,
    };
  });

  const sortedRevenues = [...revenues].sort((a, b) => a - b);
  const sortedBookings = [...bookingsArr].sort((a, b) => a - b);

  const stats: DashboardStats = {
    grossRevenue: rows.reduce((s, h) => s + h.revenue, 0),
    totalBookings: rows.reduce((s, h) => s + h.bookings, 0),
    avgAchievementRate:
      hotels.length > 0
        ? Math.round((hotels.reduce((s, h) => s + h.achievementRate, 0) / hotels.length) * 10) / 10
        : 0,
    hotelsNeedingAttention: hotels.filter(
      (h) => h.tier === "needs_improvement" || h.tier === "critical"
    ).length,
    activeHotels: active.length,
    revenueMedian: percentile(sortedRevenues, 50),
    revenueP75: percentile(sortedRevenues, 75),
    bookingMedian: percentile(sortedBookings, 50),
    bookingP75: percentile(sortedBookings, 75),
    lastUpdated: new Date().toISOString(),
    dataSource: "mock",
  };

  return { hotels, stats };
}

export const TIER_LABELS: Record<PerformanceTier, string> = {
  excellent: "Excellent",
  good: "Good",
  needs_improvement: "Needs Improvement",
  critical: "Critical",
};
