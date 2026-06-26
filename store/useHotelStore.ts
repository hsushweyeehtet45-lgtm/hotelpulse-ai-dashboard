"use client";

import { create } from "zustand";
import {
  AiReport,
  DashboardStats,
  EmailStatus,
  HotelMetrics,
} from "@/lib/types";

interface HotelState {
  aiReport: AiReport | null;
  emailStatus: EmailStatus;
  sentAt: string | null;
  sentTo: string | null;
  error: string | null;
}

interface HotelStore {
  hotels: HotelMetrics[];
  stats: DashboardStats | null;
  loading: boolean;
  loadError: string | null;
  selectedHotelId: string | null;
  hotelStates: Record<string, HotelState>;
  lastFetchedAt: string | null;

  fetchHotels: () => Promise<void>;
  selectHotel: (id: string) => void;
  generateReport: (hotelId: string) => Promise<void>;
  generateAllReports: () => Promise<void>;
  sendEmail: (hotelId: string) => Promise<void>;
  sendAllReports: () => Promise<void>;
}

function defaultHotelState(): HotelState {
  return { aiReport: null, emailStatus: "pending", sentAt: null, sentTo: null, error: null };
}

export const useHotelStore = create<HotelStore>((set, get) => ({
  hotels: [],
  stats: null,
  loading: false,
  loadError: null,
  selectedHotelId: null,
  hotelStates: {},
  lastFetchedAt: null,

  fetchHotels: async () => {
    set({ loading: true, loadError: null });
    try {
      const res = await fetch("/api/hotels", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load hotel data");
      const data = await res.json();
      const hotels: HotelMetrics[] = data.hotels;
      const stats: DashboardStats = data.stats;

      set((state) => {
        const hotelStates = { ...state.hotelStates };
        hotels.forEach((h) => {
          if (!hotelStates[h.id]) hotelStates[h.id] = defaultHotelState();
        });
        return {
          hotels: [...hotels].sort((a, b) => b.revenue - a.revenue),
          stats,
          hotelStates,
          selectedHotelId: state.selectedHotelId ?? hotels[0]?.id ?? null,
          loading: false,
          lastFetchedAt: new Date().toISOString(),
        };
      });
    } catch (err) {
      set({
        loading: false,
        loadError: err instanceof Error ? err.message : "Failed to load hotel data",
      });
    }
  },

  selectHotel: (id) => set({ selectedHotelId: id }),

  generateReport: async (hotelId) => {
    const { hotels, stats } = get();
    const hotel = hotels.find((h) => h.id === hotelId);
    if (!hotel || !stats) return;

    set((state) => ({
      hotelStates: {
        ...state.hotelStates,
        [hotelId]: { ...(state.hotelStates[hotelId] ?? defaultHotelState()), emailStatus: "generating", error: null },
      },
    }));

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotel, stats }),
      });
      if (!res.ok) throw new Error("AI generation failed");
      const { report } = await res.json();

      set((state) => ({
        hotelStates: {
          ...state.hotelStates,
          [hotelId]: { ...(state.hotelStates[hotelId] ?? defaultHotelState()), aiReport: report, emailStatus: "ready" },
        },
      }));
    } catch (err) {
      set((state) => ({
        hotelStates: {
          ...state.hotelStates,
          [hotelId]: {
            ...(state.hotelStates[hotelId] ?? defaultHotelState()),
            emailStatus: "failed",
            error: err instanceof Error ? err.message : "Generation failed",
          },
        },
      }));
    }
  },

  generateAllReports: async () => {
    const { hotels, stats } = get();
    if (!stats || hotels.length === 0) return;

    set((state) => {
      const hotelStates = { ...state.hotelStates };
      hotels.forEach((h) => {
        const current = hotelStates[h.id] ?? defaultHotelState();
        if (current.emailStatus === "sent") return;
        hotelStates[h.id] = { ...current, emailStatus: "generating", error: null };
      });
      return { hotelStates };
    });

    try {
      const pending = hotels.filter((h) => get().hotelStates[h.id]?.emailStatus !== "sent");
      const res = await fetch("/api/ai/generate-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotels: pending, stats }),
      });
      if (!res.ok) throw new Error("Bulk AI generation failed");
      const { reports } = await res.json();

      set((state) => {
        const hotelStates = { ...state.hotelStates };
        Object.entries(reports as Record<string, AiReport>).forEach(([id, report]) => {
          hotelStates[id] = { ...(hotelStates[id] ?? defaultHotelState()), aiReport: report, emailStatus: "ready" };
        });
        return { hotelStates };
      });
    } catch (err) {
      set((state) => {
        const hotelStates = { ...state.hotelStates };
        hotels.forEach((h) => {
          if (hotelStates[h.id]?.emailStatus === "generating") {
            hotelStates[h.id] = {
              ...hotelStates[h.id],
              emailStatus: "failed",
              error: err instanceof Error ? err.message : "Generation failed",
            };
          }
        });
        return { hotelStates };
      });
    }
  },

  sendEmail: async (hotelId) => {
    const { hotels, hotelStates } = get();
    const hotel = hotels.find((h) => h.id === hotelId);
    const current = hotelStates[hotelId];
    if (!hotel || !current?.aiReport) return;

    set((state) => ({
      hotelStates: {
        ...state.hotelStates,
        [hotelId]: { ...current, emailStatus: "sending", error: null },
      },
    }));

    try {
      const res = await fetch("/api/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotel, report: current.aiReport }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Send failed");

      set((state) => ({
        hotelStates: {
          ...state.hotelStates,
          [hotelId]: {
            ...current,
            emailStatus: "sent",
            sentAt: data.sentAt,
            sentTo: data.sentTo,
            error: null,
          },
        },
      }));
    } catch (err) {
      set((state) => ({
        hotelStates: {
          ...state.hotelStates,
          [hotelId]: {
            ...current,
            emailStatus: "failed",
            error: err instanceof Error ? err.message : "Send failed",
          },
        },
      }));
    }
  },

  sendAllReports: async () => {
    const { hotels } = get();
    let { hotelStates } = get();

    // Generate any reports that aren't ready yet first.
    const needsGeneration = hotels.filter((h) => !hotelStates[h.id]?.aiReport);
    if (needsGeneration.length > 0) {
      await get().generateAllReports();
      hotelStates = get().hotelStates;
    }

    const sendable = hotels
      .filter((h) => hotelStates[h.id]?.aiReport && hotelStates[h.id]?.emailStatus !== "sent")
      .map((h) => ({ hotel: h, report: hotelStates[h.id].aiReport as AiReport }));

    if (sendable.length === 0) return;

    set((state) => {
      const next = { ...state.hotelStates };
      sendable.forEach(({ hotel }) => {
        next[hotel.id] = { ...next[hotel.id], emailStatus: "sending", error: null };
      });
      return { hotelStates: next };
    });

    try {
      const res = await fetch("/api/email/send-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: sendable }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Bulk send failed");

      set((state) => {
        const next = { ...state.hotelStates };
        Object.entries(
          data.results as Record<
            string,
            { ok: boolean; sentTo?: string; sentAt?: string; error?: string }
          >
        ).forEach(([id, result]) => {
          next[id] = result.ok
            ? { ...next[id], emailStatus: "sent", sentAt: result.sentAt ?? null, sentTo: result.sentTo ?? null, error: null }
            : { ...next[id], emailStatus: "failed", error: result.error ?? "Send failed" };
        });
        return { hotelStates: next };
      });
    } catch (err) {
      set((state) => {
        const next = { ...state.hotelStates };
        sendable.forEach(({ hotel }) => {
          next[hotel.id] = {
            ...next[hotel.id],
            emailStatus: "failed",
            error: err instanceof Error ? err.message : "Bulk send failed",
          };
        });
        return { hotelStates: next };
      });
    }
  },
}));
