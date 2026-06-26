"use client";

import { RefreshCw, CalendarDays } from "lucide-react";
import clsx from "clsx";
import { useHotelStore } from "@/store/useHotelStore";

function formatTimestamp(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function currentWeekLabel(): string {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const fmt = (d: Date) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return `Week of ${fmt(start)} - ${fmt(end)}, ${now.getFullYear()}`;
}

export default function Header({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const loading = useHotelStore((s) => s.loading);
  const lastFetchedAt = useHotelStore((s) => s.lastFetchedAt);
  const fetchHotels = useHotelStore((s) => s.fetchHotels);

  return (
    <div className="mb-8 flex items-start justify-between gap-6 flex-wrap">
      <div>
        <h1 className="text-[21px] sm:text-[26px] font-bold tracking-tight">{title}</h1>
        <p className="text-text-secondary mt-1">{subtitle}</p>
        <div className="inline-flex items-center gap-1.5 bg-accent-light text-accent text-xs font-semibold px-2.5 py-1 rounded-full mt-2.5">
          <CalendarDays className="w-3 h-3" strokeWidth={2.5} />
          {currentWeekLabel()}
        </div>
      </div>

      <div className="flex flex-col items-end gap-1.5">
        <button
          onClick={() => fetchHotels()}
          disabled={loading}
          className={clsx(
            "inline-flex items-center gap-2 px-3.5 py-2 rounded-sm text-[13px] font-medium border border-border bg-elevated text-text-primary transition-all duration-150",
            loading ? "opacity-60 cursor-not-allowed" : "hover:bg-[#e8e9ed]"
          )}
        >
          <RefreshCw className={clsx("w-3.5 h-3.5", loading && "animate-spin")} />
          {loading ? "Refreshing…" : "Refresh"}
        </button>
        <span className="text-[11px] text-text-tertiary">
          Last updated: {formatTimestamp(lastFetchedAt)}
        </span>
      </div>
    </div>
  );
}
