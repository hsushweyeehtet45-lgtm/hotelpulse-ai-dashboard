"use client";

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { HotelMetrics } from "@/lib/types";
import { DONUT_PALETTE } from "@/lib/constants";

export default function BookingsChart({ hotels }: { hotels: HotelMetrics[] }) {
  const active = hotels.filter((h) => h.bookings > 0);
  const data = active.map((h) => ({ name: h.name, value: h.bookings }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="55%"
          outerRadius="85%"
          paddingAngle={1}
          stroke="#fff"
          strokeWidth={2}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={DONUT_PALETTE[i % DONUT_PALETTE.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => [`${value} bookings`, ""]} />
        <Legend
          layout="vertical"
          verticalAlign="middle"
          align="right"
          iconSize={9}
          wrapperStyle={{ fontSize: 11 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
