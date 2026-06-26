import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import DataBoot from "@/components/DataBoot";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "HotelPulse AI — Hotel Performance Intelligence Platform",
  description:
    "AI-powered weekly hotel performance dashboard: Google Sheets ingestion, KPI analytics, GPT-4o-mini insights, and automated owner email reports.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans bg-base text-text-primary">
        <DataBoot />
        <div className="grid min-h-screen" style={{ gridTemplateColumns: "240px 1fr" }}>
          <Sidebar />
          <main className="px-10 py-8 max-w-[1280px] overflow-y-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
