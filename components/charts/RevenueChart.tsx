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

// Fixed-height charts with many categories will silently drop bars/labels
// in Recharts once each category's band gets too thin to fit a tick label.
// Scaling height to the dataset size (instead of a magic fixed number)
// guarantees every hotel always gets a fully visible row, no matter how
// many are in the sheet.
const ROW_HEIGHT = 36;
const MIN_HEIGHT = 220;

export default function RevenueChart({ hotels }: { hotels: HotelMetrics[] }) {
  const data = [...hotels]
    .sort((a, b) => b.revenue - a.revenue)
    .map((h) => ({ name: h.name, revenue: h.revenue, tier: h.tier }));

  const chartHeight = Math.max(MIN_HEIGHT, data.length * ROW_HEIGHT);

  return (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <BarChart
        data={data}
        layout="vertical"
        barCategoryGap="28%"
        margin={{ left: 10, right: 16, top: 4, bottom: 4 }}
      >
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
          width={100}
          interval={0}
          tick={{ fontSize: 11, fill: "#5c6070" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          formatter={(value: number) => [formatCompactCurrency(value), "Revenue"]}
          cursor={{ fill: "#f0f1f4" }}
        />
        <Bar dataKey="revenue" radius={4} maxBarSize={22}>
          {data.map((entry, i) => (
            <Cell key={i} fill={CHART_TIER_COLORS[entry.tier]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
