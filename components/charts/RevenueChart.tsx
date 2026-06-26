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
} from "recharts";
import { HotelMetrics } from "@/lib/types";
import { CHART_TIER_COLORS, formatCompactCurrency } from "@/lib/constants";

export default function RevenueChart({ hotels }: { hotels: HotelMetrics[] }) {
  const data = [...hotels]
    .sort((a, b) => b.revenue - a.revenue)
    .map((h) => ({ name: h.name, revenue: h.revenue, tier: h.tier }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ left: 10, right: 16, top: 4, bottom: 4 }}>
        <CartesianGrid horizontal={false} stroke="#eee" />
        <XAxis
          type="number"
          tickFormatter={(v) => formatCompactCurrency(v)}
          tick={{ fontSize: 11, fill: "#8b8f9e" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={90}
          tick={{ fontSize: 11, fill: "#5c6070" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          formatter={(value: number) => [formatCompactCurrency(value), "Revenue"]}
          cursor={{ fill: "#f0f1f4" }}
        />
        <Bar dataKey="revenue" radius={4} barSize={20}>
          {data.map((entry, i) => (
            <Cell key={i} fill={CHART_TIER_COLORS[entry.tier]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
