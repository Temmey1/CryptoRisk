"use client";
import { RiskScore, DexPair, CoinDetail } from "@/types";
import { ShieldAlert, Droplets, TrendingUp, AlertOctagon, Code2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils/format";

interface Props {
  risk: RiskScore;
  dex?: DexPair | null;
  detail?: CoinDetail | null;
}

interface Signal {
  icon: typeof ShieldAlert;
  label: string;
  value: string;
  status: "safe" | "warn" | "danger";
  detail?: string;
}

export function SafetySignals({ risk, dex, detail }: Props) {
  const liqFactor = risk.factors.find((f) => f.name === "Liquidity");
  const volFactor = risk.factors.find((f) => f.name === "Volatility");
  const ageFactor = risk.factors.find((f) => f.name === "TokenAge");
  const volTrendFactor = risk.factors.find((f) => f.name === "VolumeTrend");

  const signals: Signal[] = [
    {
      icon: Droplets,
      label: "Liquidity",
      value: dex?.liquidity?.usd
        ? formatCurrency(dex.liquidity.usd, true)
        : liqFactor?.score && liqFactor.score < 40 ? "Strong" : "Moderate",
      status: (liqFactor?.score ?? 50) < 35 ? "safe" : (liqFactor?.score ?? 50) < 65 ? "warn" : "danger",
      detail: liqFactor?.description,
    },
    {
      icon: TrendingUp,
      label: "Volatility",
      value: (volFactor?.score ?? 50) < 35 ? "Low" : (volFactor?.score ?? 50) < 65 ? "Moderate" : "High",
      status: (volFactor?.score ?? 50) < 35 ? "safe" : (volFactor?.score ?? 50) < 65 ? "warn" : "danger",
      detail: volFactor?.description,
    },
    {
      icon: AlertOctagon,
      label: "Suspicious Activity",
      value: (volTrendFactor?.score ?? 50) > 75 ? "Detected" : "None Detected",
      status: (volTrendFactor?.score ?? 50) > 75 ? "danger" : (volTrendFactor?.score ?? 50) > 50 ? "warn" : "safe",
      detail: volTrendFactor?.description,
    },
    {
      icon: Code2,
      label: "Contract Safety",
      value: detail?.platforms && Object.keys(detail.platforms).length > 0
        ? "On-chain verified" : "No contract data",
      status: detail?.platforms && Object.keys(detail.platforms).length > 0 ? "safe" : "warn",
      detail: detail?.platforms
        ? `Deployed on: ${Object.keys(detail.platforms).slice(0, 2).join(", ")}`
        : "Contract address data not available for this token.",
    },
  ];

  const statusStyles = {
    safe: { bg: "bg-green-500/5", border: "border-green-500/20", icon: "text-accent-green", dot: "bg-accent-green" },
    warn: { bg: "bg-amber-500/5", border: "border-amber-500/20", icon: "text-accent-amber", dot: "bg-accent-amber" },
    danger: { bg: "bg-red-500/5", border: "border-red-500/20", icon: "text-accent-red", dot: "bg-accent-red" },
  };

  return (
    <div className="bg-bg-card border border-bg-border rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <ShieldAlert className="w-4 h-4 text-accent-cyan" />
        <h3 className="font-display font-semibold text-slate-200">Safety Signals</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {signals.map((sig) => {
          const s = statusStyles[sig.status];
          return (
            <div key={sig.label} className={`rounded-lg border p-3 ${s.bg} ${s.border}`}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <sig.icon className={`w-3.5 h-3.5 ${s.icon}`} />
                  <span className="text-xs font-medium text-slate-400">{sig.label}</span>
                </div>
                <span className={`w-2 h-2 rounded-full ${s.dot}`} />
              </div>
              <p className={`text-sm font-semibold ${s.icon}`}>{sig.value}</p>
              {sig.detail && <p className="text-xs text-slate-600 mt-1 leading-relaxed">{sig.detail}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
