import { RawHotelRow } from "./types";

/**
 * Demo dataset — used automatically whenever GOOGLE_SHEETS_SPREADSHEET_ID /
 * service-account credentials are not set in .env.local. This is an exact
 * copy of the real HotelPulse spreadsheet ("N8N Mock Data - Sheet1"), so
 * the demo experience matches production data 1:1. It's replaced
 * transparently by live Google Sheets data once credentials are added.
 *
 * Note: the first owner email below has been corrected from a typo in the
 * source spreadsheet ("gmail,com" -> "gmail.com"). Fix this in the actual
 * sheet too if you haven't — otherwise that row's email send will fail
 * once TEST_EMAIL_OVERRIDE is removed. While testing, set
 * TEST_EMAIL_OVERRIDE in .env.local to your own address so every email
 * (regardless of which hotel it's "for") is redirected to you.
 */
export const MOCK_HOTELS: RawHotelRow[] = [
  {
    id: "1",
    name: "Songhe Inn",
    nameLocal: "松河商旅",
    ownerEmail: "pppiyathida1234@gmail.com",
    revenue: 482000,
    bookings: 96,
  },
  {
    id: "2",
    name: "Riverside Hotel",
    nameLocal: "河畔城市旅店",
    ownerEmail: "ceo.riverside@example.com",
    revenue: 315000,
    bookings: 71,
  },
  {
    id: "3",
    name: "Blue Bay Hostel",
    nameLocal: "藍灣青年旅舍",
    ownerEmail: "owner.bluebay@example.com",
    revenue: 128000,
    bookings: 54,
  },
  {
    id: "4",
    name: "Sky Spa Resort",
    nameLocal: "晴空溫泉會館",
    ownerEmail: "boss.skyspa@example.com",
    revenue: 598000,
    bookings: 102,
  },
  {
    id: "5",
    name: "Orange Light",
    nameLocal: "橙光設計旅店",
    ownerEmail: "gm.orangelight@example.com",
    revenue: 256000,
    bookings: 49,
  },
  {
    id: "6",
    name: "Forest Hill",
    nameLocal: "森丘山居",
    ownerEmail: "owner.foresthill@example.com",
    revenue: 92000,
    bookings: 21,
  },
  {
    id: "7",
    name: "Cape Cottage",
    nameLocal: "海角小屋",
    ownerEmail: "owner.capecottage@example.com",
    revenue: 0,
    bookings: 0,
  },
  {
    id: "8",
    name: "Starlight Biz",
    nameLocal: "星辰商務旅店",
    ownerEmail: "ceo.starlight@example.com",
    revenue: 374000,
    bookings: 80,
  },
  {
    id: "9",
    name: "Artis Inn",
    nameLocal: "文青行旅",
    ownerEmail: "owner.artis@example.com",
    revenue: 167000,
    bookings: 37,
  },
  {
    id: "10",
    name: "Ocean View",
    nameLocal: "望海精品旅館",
    ownerEmail: "gm.oceanview@example.com",
    revenue: 442000,
    bookings: 88,
  },
];
