import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import MobileTopBar from "@/components/MobileTopBar";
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

// Without this, mobile browsers render the page at desktop width and zoom
// out, which is the most common reason a perfectly responsive layout still
// "looks unresponsive" on a phone.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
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
        <MobileTopBar />
        {/*
          Below lg: normal block flow. Sidebar is `fixed`/off-canvas (see
          Sidebar.tsx) so it doesn't reserve any column space here.
          At lg+: reverts to the original two-column grid, pixel-identical
          to the previous desktop layout.
        */}
        <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
          <Sidebar />
          <main className="px-4 sm:px-6 lg:px-10 py-6 lg:py-8 max-w-[1280px] overflow-y-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
