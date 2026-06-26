import { google } from "googleapis";
import { RawHotelRow } from "./types";
import { MOCK_HOTELS } from "./mockData";

/**
 * ── Google Sheets integration ─────────────────────────────────────────
 *
 * Matches the real HotelPulse spreadsheet ("N8N Mock Data - Sheet1"),
 * which has 5 columns and no target-revenue column:
 *
 *   Hotel Name (local script) | Hotel Name (English) | Revenue | Order |
 *   Boss / Owner Gmail
 *
 * Column matching is keyword-based and order-tolerant: it looks for
 * "revenue", "order"/"booking", and "gmail"/"email" anywhere in the header
 * row (case-insensitive substring match — handles the source sheet's
 * "Boss Gmail" header). Whatever columns are left, in their original
 * left-to-right order, are treated as [local name, English name] — which
 * matches the real sheet's column order (Chinese name first, English name
 * second). This means the parser works whether the header row is fully
 * labeled, partially labeled, or uses a merged "brandname" header cell
 * spanning both name columns, as it does in the real sheet.
 *
 * Auth: a Google Cloud service account with "Viewer" access to the sheet
 * (share the sheet with the service account's client_email).
 *
 * Required env vars:
 *   GOOGLE_SHEETS_SPREADSHEET_ID
 *   GOOGLE_SERVICE_ACCOUNT_EMAIL
 *   GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY   (escaped \n is handled below)
 *   GOOGLE_SHEETS_RANGE                  (optional, default "Sheet1!A1:E")
 *
 * If any required var is missing, this module transparently falls back to
 * the bundled mock dataset (an exact copy of the real sheet) so the rest
 * of the app keeps working in demo mode.
 */

function isConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
  );
}

/**
 * Finds the index of the first header cell containing any of the given
 * keywords (case-insensitive substring match). Returns -1 if none match.
 */
function findColumn(headerRow: string[], keywords: string[]): number {
  return headerRow.findIndex((h) => keywords.some((k) => h.includes(k)));
}

function parseRows(values: string[][]): RawHotelRow[] {
  if (!values || values.length < 2) return [];
  const headerRow = values[0].map((h) => (h ?? "").trim().toLowerCase());

  const revenueIdx = findColumn(headerRow, ["revenue"]);
  const bookingsIdx = findColumn(headerRow, ["order", "booking"]);
  const emailIdx = findColumn(headerRow, ["gmail", "email"]);

  const claimed = new Set([revenueIdx, bookingsIdx, emailIdx].filter((i) => i >= 0));
  const nameIdxs = headerRow.map((_, i) => i).filter((i) => !claimed.has(i));
  const localNameIdx = nameIdxs[0] ?? -1;
  const nameIdx = nameIdxs[1] ?? nameIdxs[0] ?? -1;

  const toNumber = (v: string | undefined) => {
    const n = Number(String(v ?? "").replace(/[,$\s]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };
  const cell = (row: string[], idx: number) => (idx >= 0 ? (row[idx] ?? "").trim() : "");

  const rows = values
    .slice(1)
    .filter((r) => r.length > 0 && (cell(r, nameIdx) || cell(r, localNameIdx)));

  return rows.map((r, i) => {
    const englishName = cell(r, nameIdx);
    const localName = cell(r, localNameIdx);
    return {
      id: String(i + 1),
      name: englishName || localName || `Hotel ${i + 1}`,
      // If only one name column was found, don't duplicate it as nameLocal.
      nameLocal: nameIdx !== localNameIdx ? localName || undefined : undefined,
      ownerEmail: cell(r, emailIdx) || "unknown@example.com",
      revenue: toNumber(cell(r, revenueIdx)),
      bookings: toNumber(cell(r, bookingsIdx)),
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
    const range = process.env.GOOGLE_SHEETS_RANGE || "Sheet1!A1:E";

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
