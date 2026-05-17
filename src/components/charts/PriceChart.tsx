"use client";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { PriceHistoryPoint } from "@/types";
import { formatCurrency } from "@/lib/utils/format";
import { format } from "date-fns";

interface Props {
  data: PriceHistoryPoint[];
  height?: number;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: number }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs text-slate-500 mb-1">{label ? format(new Date(label), "MMM d, HH:mm") : ""}</p>
      <p className="text-sm font-mono font-bold text-accent-cyan">{formatCurrency(payload[0].value)}</p>
    </div>
  );
}

export function PriceChart({ data, height = 200 }: Props) {
  if (!data?.length) return (
    <div className="flex items-center justify-center bg-bg-elevated rounded-xl" style={{ height }}>
      <p className="text-slate-600 text-sm">No chart data</p>
    </div>
  );

  const isPositive = data.length > 1 && data[data.length - 1].price >= data[0].price;
  const color = isPositive ? "#00FF94" : "#FF3D5C";

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.2} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1A2438" vertical={false} />
        <XAxis
          dataKey="timestamp"
          tickFormatter={(ts) => format(new Date(ts), "MMM d")}
          tick={{ fill: "#475569", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tickFormatter={(v) => formatCurrency(v, true)}
          tick={{ fill: "#475569", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={70}
          domain={["auto", "auto"]}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="price"
          stroke={color}
          strokeWidth={2}
          fill="url(#priceGrad)"
          dot={false}
          activeDot={{ r: 4, fill: color }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
