"use client";
import { RiskScore } from "@/types";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { TagBadge } from "@/components/ui/TagBadge";
import { ChevronDown, ChevronUp, AlertTriangle, ShieldCheck, Minus } from "lucide-react";
import { useState } from "react";

interface Props { risk: RiskScore; }

const SIGNAL_ICONS = {
  positive: ShieldCheck,
  neutral: Minus,
  negative: AlertTriangle,
};
const SIGNAL_COLORS = {
  positive: "text-accent-green",
  neutral: "text-slate-400",
  negative: "text-accent-red",
};

export function RiskScoreCard({ risk }: Props) {
  const [expanded, setExpanded] = useState(false);
  const pct = risk.totalScore;

  const ringColor = risk.riskLevel === "low"
    ? "#00FF94" : risk.riskLevel === "medium" ? "#FFB547" : "#FF3D5C";

  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference * (1 - pct / 100);

  return (
    <div className="bg-bg-card border border-bg-border rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-slate-200">Risk Analysis</h3>
        <RiskBadge level={risk.riskLevel} />
      </div>

      {/* Score Ring */}
      <div className="flex items-center gap-6">
        <div className="relative w-24 h-24 flex-shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
            <circle cx="44" cy="44" r="36" fill="none" stroke="#1A2438" strokeWidth="8" />
            <circle
              cx="44" cy="44" r="36" fill="none"
              stroke={ringColor} strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 1s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-display font-bold" style={{ color: ringColor }}>{pct}</span>
            <span className="text-xs text-slate-500">/ 100</span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm text-slate-300 leading-relaxed">{risk.summary}</p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {risk.tags.map((tag) => <TagBadge key={tag} tag={tag} />)}
          </div>
        </div>
      </div>

      {/* Factor breakdown */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between text-xs text-slate-500 hover:text-slate-300 transition-colors py-2 border-t border-bg-border"
      >
        <span>Why this score?</span>
        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {expanded && (
        <div className="space-y-3 animate-slide-up">
          {risk.factors.map((factor) => {
            const Icon = SIGNAL_ICONS[factor.signal];
            const color = SIGNAL_COLORS[factor.signal];
            const barColor = factor.signal === "positive" ? "#00FF94" : factor.signal === "negative" ? "#FF3D5C" : "#475569";
            return (
              <div key={factor.name} className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${color}`} />
                    <span className="text-xs font-medium text-slate-300 truncate">{factor.label}</span>
                  </div>
                  <span className="text-xs font-mono text-slate-400 flex-shrink-0">{factor.score}/100</span>
                </div>
                <div className="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${factor.score}%`, backgroundColor: barColor }}
                  />
                </div>
                <p className="text-xs text-slate-500 pl-5">{factor.description}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
