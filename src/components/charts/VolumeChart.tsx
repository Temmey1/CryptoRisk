"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { PriceHistoryPoint } from "@/types";
import { formatCurrency } from "@/lib/utils/format";
import { format } from "date-fns";

export function VolumeChart({ data, height = 160 }: { data: PriceHistoryPoint[]; height?: number }) {
  if (!data?.length) return null;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1A2438" vertical={false} />
        <XAxis
          dataKey="timestamp"
          tickFormatter={(ts) => format(new Date(ts), "MMM d")}
          tick={{ fill: "#475569", fontSize: 11 }}
          axisLine={false} tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis tickFormatter={(v) => formatCurrency(v, true)} tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
        <Tooltip
          formatter={(v: number) => [formatCurrency(v, true), "Volume"]}
          contentStyle={{ background: "#111927", border: "1px solid #1A2438", borderRadius: "8px" }}
          labelFormatter={(ts) => format(new Date(ts), "MMM d, yyyy")}
          labelStyle={{ color: "#94a3b8" }}
          itemStyle={{ color: "#00E5FF" }}
        />
        <Bar dataKey="volume" fill="#00E5FF" fillOpacity={0.6} radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
