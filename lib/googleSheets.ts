import { google } from "googleapis";
import { RawHotelRow } from "./types";
import { MOCK_HOTELS } from "./mockData";

/**
 * ── Google Sheets integration ─────────────────────────────────────────
 *
 * Expects a sheet with a header row and these columns (any order, matched
 * by header name, case-insensitive):
 *
 *   Hotel Name | Hotel Name (Local) | Owner Email | Weekly Revenue |
 *   Weekly Bookings | Target Revenue
 *
 * Auth: a Google Cloud service account with "Viewer" access to the sheet
 * (share the sheet with the service account's client_email).
 *
 * Required env vars:
 *   GOOGLE_SHEETS_SPREADSHEET_ID
 *   GOOGLE_SERVICE_ACCOUNT_EMAIL
 *   GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY   (escaped \n is handled below)
 *   GOOGLE_SHEETS_RANGE                  (optional, default "Sheet1!A1:F")
 *
 * If any required var is missing, this module transparently falls back to
 * the bundled mock dataset so the rest of the app keeps working in demo
 * mode — useful for local development and for reviewing this assignment
 * without provisioning real Google Cloud credentials.
 */

function isConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
  );
}

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

const HEADER_ALIASES: Record<string, string> = {
  hotelname: "name",
  hotel: "name",
  name: "name",
  hotelnamelocal: "nameLocal",
  localname: "nameLocal",
  ownerEmail: "ownerEmail",
  owneremail: "ownerEmail",
  email: "ownerEmail",
  weeklyrevenue: "revenue",
  revenue: "revenue",
  weeklybookings: "bookings",
  bookings: "bookings",
  orders: "bookings",
  targetrevenue: "targetRevenue",
  target: "targetRevenue",
};

function parseRows(values: string[][]): RawHotelRow[] {
  if (!values || values.length < 2) return [];
  const headerRow = values[0].map(normalizeHeader);
  const fieldIndex: Record<string, number> = {};
  headerRow.forEach((h, i) => {
    const mapped = HEADER_ALIASES[h];
    if (mapped) fieldIndex[mapped] = i;
  });

  const rows = values.slice(1).filter((r) => r.length > 0 && r[fieldIndex["name"] ?? 0]);

  return rows.map((r, i) => {
    const get = (key: string) => (fieldIndex[key] !== undefined ? r[fieldIndex[key]] : "");
    const toNumber = (v: string) => {
      const n = Number(String(v).replace(/[,$\s]/g, ""));
      return Number.isFinite(n) ? n : 0;
    };
    return {
      id: String(i + 1),
      name: get("name") || `Hotel ${i + 1}`,
      nameLocal: get("nameLocal") || undefined,
      ownerEmail: get("ownerEmail") || "unknown@example.com",
      revenue: toNumber(get("revenue")),
      bookings: toNumber(get("bookings")),
      targetRevenue: toNumber(get("targetRevenue")),
    };
  });
}

export async function fetchHotelData(): Promise<{
  rows: RawHotelRow[];
  source: "google_sheets" | "mock";
}> {
  if (!isConfigured()) {
    return { rows: MOCK_HOTELS, source: "mock" };
  }

  try {
    const privateKey = (process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || "").replace(/\\n/g, "\n");

    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });

    const sheets = google.sheets({ version: "v4", auth });
    const range = process.env.GOOGLE_SHEETS_RANGE || "Sheet1!A1:F";

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
      range,
    });

    const values = (res.data.values || []) as string[][];
    const rows = parseRows(values);

    if (rows.length === 0) {
      // Sheet reachable but empty/misconfigured — fall back rather than
      // showing a blank dashboard.
      return { rows: MOCK_HOTELS, source: "mock" };
    }

    return { rows, source: "google_sheets" };
  } catch (err) {
    console.error("[googleSheets] Falling back to mock data:", err);
    return { rows: MOCK_HOTELS, source: "mock" };
  }
}

export function googleSheetsConfigured(): boolean {
  return isConfigured();
}
