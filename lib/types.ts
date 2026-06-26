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

/** One row as it comes back from Google Sheets (after parsing). */
export interface RawHotelRow {
  id: string;
  name: string;
  nameLocal?: string;
  ownerEmail: string;
  revenue: number;
  bookings: number;
  targetRevenue: number;
}

/** A hotel row enriched with every calculated KPI. */
export interface HotelMetrics extends RawHotelRow {
  achievementRate: number; // % of target revenue achieved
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
