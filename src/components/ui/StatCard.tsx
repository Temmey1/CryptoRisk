import { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string;
  subValue?: string;
  icon?: LucideIcon;
  trend?: number;
  accent?: "cyan" | "green" | "red" | "amber";
}

const ACCENTS = {
  cyan: "text-accent-cyan border-accent-cyan/20 bg-accent-cyan/5",
  green: "text-accent-green border-accent-green/20 bg-accent-green/5",
  red: "text-accent-red border-accent-red/20 bg-accent-red/5",
  amber: "text-accent-amber border-accent-amber/20 bg-accent-amber/5",
};

export function StatCard({ label, value, subValue, icon: Icon, trend, accent = "cyan" }: Props) {
  return (
    <div className={`rounded-xl border p-5 ${ACCENTS[accent]}`}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</p>
        {Icon && <Icon className={`w-4 h-4 opacity-60 text-current`} />}
      </div>
      <p className="text-2xl font-display font-bold text-current">{value}</p>
      {subValue && <p className="text-xs text-slate-500 mt-1">{subValue}</p>}
      {trend !== undefined && (
        <p className={`text-xs mt-2 font-medium ${trend >= 0 ? "text-accent-green" : "text-accent-red"}`}>
          {trend >= 0 ? "▲" : "▼"} {Math.abs(trend).toFixed(2)}%
        </p>
      )}
    </div>
  );
}
