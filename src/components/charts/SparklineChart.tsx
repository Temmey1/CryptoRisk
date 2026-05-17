"use client";
import { LineChart, Line, ResponsiveContainer } from "recharts";

interface Props {
  data: number[];
  positive?: boolean;
  height?: number;
}

export function SparklineChart({ data, positive, height = 40 }: Props) {
  if (!data?.length) return null;
  const isUp = positive ?? (data[data.length - 1] >= data[0]);
  const color = isUp ? "#00FF94" : "#FF3D5C";
  const points = data.slice(-20).map((price, i) => ({ i, price }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={points}>
        <Line type="monotone" dataKey="price" stroke={color} strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
