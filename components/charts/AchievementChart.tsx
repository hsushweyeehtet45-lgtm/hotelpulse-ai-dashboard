"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import { HotelMetrics } from "@/lib/types";
import { CHART_TIER_COLORS } from "@/lib/constants";

export default function AchievementChart({ hotels }: { hotels: HotelMetrics[] }) {
  const data = [...hotels]
    .sort((a, b) => b.achievementRate - a.achievementRate)
    .map((h) => ({ name: h.name, achievementRate: h.achievementRate, tier: h.tier }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ left: 0, right: 16, top: 8, bottom: 40 }}>
        <CartesianGrid vertical={false} stroke="#eee" />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 10, fill: "#5c6070" }}
          axisLine={false}
          tickLine={false}
          angle={-30}
          textAnchor="end"
          interval={0}
        />
        <YAxis
          tickFormatter={(v) => `${v}%`}
          tick={{ fontSize: 11, fill: "#8b8f9e" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip formatter={(value: number) => [`${value}%`, "Achievement Rate"]} cursor={{ fill: "#f0f1f4" }} />
        <ReferenceLine y={100} stroke="#4f5bd5" strokeDasharray="4 4" label={{ value: "Target", fontSize: 11, fill: "#4f5bd5", position: "insideTopRight" }} />
        <Bar dataKey="achievementRate" radius={4} barSize={22}>
          {data.map((entry, i) => (
            <Cell key={i} fill={CHART_TIER_COLORS[entry.tier]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
