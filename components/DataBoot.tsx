"use client";

import { useEffect } from "react";
import { useHotelStore } from "@/store/useHotelStore";

export default function DataBoot() {
  const fetchHotels = useHotelStore((s) => s.fetchHotels);
  const lastFetchedAt = useHotelStore((s) => s.lastFetchedAt);

  useEffect(() => {
    if (!lastFetchedAt) {
      fetchHotels();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
