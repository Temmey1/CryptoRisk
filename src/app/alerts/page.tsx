"use client";
import { useState, useEffect } from "react";
import { AlertForm } from "@/components/alerts/AlertForm";
import { Bell, Trash2, CheckCircle, Clock, ToggleLeft, ToggleRight } from "lucide-react";
import { timeAgo } from "@/lib/utils/format";

interface AlertSub {
  _id: string;
  email: string;
  coinId?: string;
  coinName?: string;
  alertType: string;
  threshold?: number;
  active: boolean;
  createdAt: string;
  lastTriggered?: string;
}

const ALERT_TYPE_LABELS: Record<string, string> = {
  volume_spike: "Volume Spike",
  new_listing: "New Listing",
  risk_change: "Risk Level Change",
  price_change: "Price Change",
};

export default function AlertsPage() {
  const [email, setEmail] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [alerts, setAlerts] = useState<AlertSub[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);

  async function fetchAlerts(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/alerts?email=${encodeURIComponent(emailInput)}`);
      const data = await res.json();
      if (data.success) {
        setAlerts(data.data);
        setEmail(emailInput);
      }
    } finally {
      setLoading(false);
    }
  }

  async function deleteAlert(id: string) {
    setDeleteLoading(id);
    await fetch(`/api/alerts?id=${id}`, { method: "DELETE" });
    setAlerts((prev) => prev.filter((a) => a._id !== id));
    setDeleteLoading(null);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl text-slate-100 mb-2">Alerts</h1>
        <p className="text-slate-500 text-sm">Subscribe to alerts for volume spikes, new listings, and risk level changes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Create alert */}
        <div>
          <AlertForm onSuccess={() => email && fetchAlerts({ preventDefault: () => {} } as React.FormEvent)} />
        </div>

        {/* Manage alerts */}
        <div className="space-y-4">
          <div className="bg-bg-card border border-bg-border rounded-xl p-5">
            <h3 className="font-display font-semibold text-slate-200 mb-4">Manage Your Alerts</h3>
            <form onSubmit={fetchAlerts} className="flex gap-2">
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter your email"
                required
                className="flex-1 bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-accent-cyan/50 transition-colors"
              />
              <button type="submit" disabled={loading}
                className="bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan font-medium text-sm px-4 py-2 rounded-lg hover:bg-accent-cyan/20 transition-colors disabled:opacity-50">
                {loading ? "..." : "View"}
              </button>
            </form>
          </div>

          {email && alerts.length === 0 && !loading && (
            <div className="text-center py-8 text-slate-600 text-sm">
              No active alerts for {email}
            </div>
          )}

          {alerts.map((alert) => (
            <div key={alert._id} className="bg-bg-card border border-bg-border rounded-xl p-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  alert.active ? "bg-accent-cyan/10" : "bg-slate-800"
                }`}>
                  <Bell className={`w-4 h-4 ${alert.active ? "text-accent-cyan" : "text-slate-600"}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-300">
                    {ALERT_TYPE_LABELS[alert.alertType] || alert.alertType}
                    {alert.coinName && <span className="text-accent-cyan ml-1">· {alert.coinName}</span>}
                  </p>
                  {alert.threshold && (
                    <p className="text-xs text-slate-500">Threshold: {alert.threshold}%</p>
                  )}
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 text-xs text-slate-600">
                      <Clock className="w-3 h-3" /> {timeAgo(alert.createdAt)}
                    </span>
                    {alert.lastTriggered && (
                      <span className="flex items-center gap-1 text-xs text-accent-green">
                        <CheckCircle className="w-3 h-3" /> Triggered {timeAgo(alert.lastTriggered)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => deleteAlert(alert._id)}
                disabled={deleteLoading === alert._id}
                className="p-1.5 text-slate-600 hover:text-accent-red transition-colors flex-shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Alert types info */}
      <div className="mt-12 bg-bg-card border border-bg-border rounded-xl p-6">
        <h3 className="font-display font-semibold text-slate-200 mb-4">Alert Types Explained</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { type: "Volume Spike", desc: "Triggered when a token's 24h trading volume increases dramatically compared to its market cap average." },
            { type: "New Listing", desc: "Triggered when new tokens are detected on decentralized exchanges. Useful for early discovery." },
            { type: "Risk Level Change", desc: "Triggered when a coin's risk score changes category (e.g., from Medium to High Risk)." },
            { type: "Price Change", desc: "Triggered when a coin's price moves by your configured threshold percentage within 24 hours." },
          ].map(({ type, desc }) => (
            <div key={type} className="flex gap-3">
              <Bell className="w-4 h-4 text-accent-cyan flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-slate-300 mb-1">{type}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-600 mt-4 pt-4 border-t border-bg-border">
          📧 Alerts are delivered via email. Telegram support coming soon. Email delivery requires SMTP configuration.
        </p>
      </div>
    </div>
  );
}
