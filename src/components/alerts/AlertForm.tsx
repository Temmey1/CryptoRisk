"use client";
import { useState } from "react";
import { Bell, CheckCircle, AlertCircle, X } from "lucide-react";
import { AlertType } from "@/types";

const ALERT_TYPES: { value: AlertType; label: string; description: string }[] = [
  { value: "volume_spike", label: "Volume Spike", description: "Alert when trading volume spikes significantly" },
  { value: "new_listing", label: "New Listing", description: "Alert when new tokens are listed" },
  { value: "risk_change", label: "Risk Level Change", description: "Alert when risk score changes significantly" },
  { value: "price_change", label: "Price Change", description: "Alert when price moves by threshold %" },
];

interface Props {
  coinId?: string;
  coinName?: string;
  onSuccess?: () => void;
}

export function AlertForm({ coinId, coinName, onSuccess }: Props) {
  const [email, setEmail] = useState("");
  const [alertType, setAlertType] = useState<AlertType>("volume_spike");
  const [threshold, setThreshold] = useState<string>("20");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ type: "success" | "error"; message: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          coinId,
          coinName,
          alertType,
          threshold: alertType === "price_change" ? parseFloat(threshold) : undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setResult({ type: "success", message: "Alert created! You'll be notified when triggered." });
        setEmail("");
        onSuccess?.();
      } else {
        setResult({ type: "error", message: data.error || "Failed to create alert" });
      }
    } catch {
      setResult({ type: "error", message: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-bg-card border border-bg-border rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Bell className="w-4 h-4 text-accent-cyan" />
        <h3 className="font-display font-semibold text-slate-200">
          {coinName ? `Set Alert for ${coinName}` : "Create Alert"}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs text-slate-500 mb-1.5">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            required
            className="w-full bg-bg-elevated border border-bg-border rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-accent-cyan/50 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1.5">Alert Type</label>
          <div className="grid grid-cols-1 gap-2">
            {ALERT_TYPES.map((at) => (
              <label key={at.value}
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                  alertType === at.value
                    ? "border-accent-cyan/40 bg-accent-cyan/5"
                    : "border-bg-border hover:border-slate-600"
                }`}
              >
                <input type="radio" name="alertType" value={at.value} checked={alertType === at.value}
                  onChange={() => setAlertType(at.value)} className="mt-0.5 accent-cyan-400" />
                <div>
                  <p className="text-xs font-semibold text-slate-300">{at.label}</p>
                  <p className="text-xs text-slate-600">{at.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {alertType === "price_change" && (
          <div>
            <label className="block text-xs text-slate-500 mb-1.5">Price Change Threshold (%)</label>
            <input
              type="number" value={threshold} onChange={(e) => setThreshold(e.target.value)}
              min="1" max="1000" step="1"
              className="w-full bg-bg-elevated border border-bg-border rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-accent-cyan/50 transition-colors"
            />
          </div>
        )}

        {result && (
          <div className={`flex items-start gap-2 p-3 rounded-lg border text-sm ${
            result.type === "success"
              ? "bg-green-500/10 border-green-500/30 text-green-400"
              : "bg-red-500/10 border-red-500/30 text-red-400"
          }`}>
            {result.type === "success"
              ? <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              : <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            }
            <p>{result.message}</p>
            <button type="button" onClick={() => setResult(null)} className="ml-auto flex-shrink-0">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan font-semibold text-sm py-2.5 rounded-lg hover:bg-accent-cyan/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Creating..." : "Create Alert"}
        </button>
      </form>
    </div>
  );
}
