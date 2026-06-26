// Core domain types shared across the app, API routes, and lib helpers.

export type PerformanceTier =
  | "excellent"
  | "good"
  | "needs_improvement"
  | "critical";

/**
 * The full lifecycle of a hotel's email report, exactly as specified:
 * Pending -> Generating -> Ready -> Sending -> Sent (or Failed)
 */
export type EmailStatus =
  | "pending"
  | "generating"
  | "ready"
  | "sending"
  | "sent"
  | "failed";

/**
 * One row as it comes back from Google Sheets (after parsing).
 * Matches the real HotelPulse spreadsheet columns: a local-language hotel
 * name, an English hotel name, weekly revenue, weekly order count, and the
 * owner's Gmail address. There is no "target revenue" column in the real
 * sheet, so per-hotel targets are not part of the raw row — see
 * `HotelMetrics.targetRevenue`, which is computed by the analytics engine.
 */
export interface RawHotelRow {
  id: string;
  name: string;
  nameLocal?: string;
  ownerEmail: string;
  revenue: number;
  bookings: number;
}

/** A hotel row enriched with every calculated KPI. */
export interface HotelMetrics extends RawHotelRow {
  /**
   * Computed weekly benchmark (the average revenue across active hotels
   * this week), used as the implicit "target" since the real sheet has no
   * per-hotel target column. Same value for every hotel in a given week.
   */
  targetRevenue: number;
  achievementRate: number; // % of the computed benchmark achieved
  revenueRank: number; // 1 = highest revenue
  bookingRank: number; // 1 = highest bookings
  revenuePerBooking: number;
  healthScore: number; // 0-100 composite score
  tier: PerformanceTier;
}

/** Structured AI output, matching the spec's required JSON shape. */
export interface AiReport {
  tier: PerformanceTier;
  confidence: number; // 0-1
  executiveSummary: string;
  strengths: string[];
  risks: string[];
  recommendations: string[];
  emailSubject: string;
  emailBody: string;
  generatedAt: string;
  source: "openai" | "fallback";
}

/** A hotel combined with its current AI report + email automation state. */
export interface HotelWithStatus extends HotelMetrics {
  aiReport: AiReport | null;
  emailStatus: EmailStatus;
  sentAt: string | null;
  sentTo: string | null;
  error: string | null;
}

export interface DashboardStats {
  grossRevenue: number;
  totalBookings: number;
  avgAchievementRate: number;
  hotelsNeedingAttention: number;
  activeHotels: number;
  revenueMedian: number;
  revenueP75: number;
  bookingMedian: number;
  bookingP75: number;
  lastUpdated: string;
  dataSource: "google_sheets" | "mock";
}

export interface HotelsApiResponse {
  hotels: HotelMetrics[];
  stats: DashboardStats;
}

export interface IntegrationStatus {
  googleSheetsConfigured: boolean;
  openAiConfigured: boolean;
  resendConfigured: boolean;
  testEmailOverride: string | null;
}
