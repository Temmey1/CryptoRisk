import { RiskLevel } from "@/types";

interface Props {
  level: RiskLevel;
  score?: number;
  size?: "sm" | "md" | "lg";
}

const COLORS = {
  low: { text: "text-risk-low", bg: "bg-risk-low", border: "border-risk-low", label: "Low Risk" },
  medium: { text: "text-risk-medium", bg: "bg-risk-medium", border: "border-risk-medium", label: "Medium Risk" },
  high: { text: "text-risk-high", bg: "bg-risk-high", border: "border-risk-high", label: "High Risk" },
};

const SIZES = {
  sm: "text-xs px-2 py-0.5",
  md: "text-xs px-3 py-1",
  lg: "text-sm px-4 py-1.5",
};

export function RiskBadge({ level, score, size = "md" }: Props) {
  const c = COLORS[level];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-medium font-mono ${c.text} ${c.bg} ${c.border} ${SIZES[size]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.text} bg-current`} />
      {score !== undefined ? `${score}/100` : c.label}
    </span>
  );
}
