"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { PriceChart } from "@/components/charts/PriceChart";
import { VolumeChart } from "@/components/charts/VolumeChart";
import { RiskScoreCard } from "@/components/risk/RiskScoreCard";
import { SafetySignals } from "@/components/risk/SafetySignals";
import { AlertForm } from "@/components/alerts/AlertForm";
import { TagBadge } from "@/components/ui/TagBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatPercent, formatNumber, formatAge } from "@/lib/utils/format";
import {
  ArrowLeft, ExternalLink, Globe, Twitter, Github, MessageCircle,
  Bookmark, BookmarkCheck, TrendingUp, TrendingDown, Info, Bell
} from "lucide-react";
import { CoinDetail, PriceHistoryPoint, RiskScore, DexPair } from "@/types";

interface CoinPageData {
  detail: CoinDetail;
  market: {
    id: string; symbol: string; name: string; image: string;
    current_price: number; market_cap: number; total_volume: number;
    high_24h: number; low_24h: number;
    price_change_percentage_24h: number;
    price_change_percentage_7d_in_currency: number;
    circulating_supply: number; total_supply: number | null;
    ath: number; ath_change_percentage: number;
    last_updated: string;
  };
  history: PriceHistoryPoint[];
  risk: RiskScore;
  dex?: DexPair | null;
}

const PERIODS = [
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
];

export default function CoinPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<CoinPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState(30);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "risk" | "alerts">("overview");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`/api/coins/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (!d.success) throw new Error(d.error);
        setData(d.data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

    fetch("/api/watchlist")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setInWatchlist(d.data.some((i: { coinId: string }) => i.coinId === id));
      });
  }, [id]);

  async function toggleWatchlist() {
    if (!data) return;
    if (inWatchlist) {
      try {
        const res = await fetch(`/api/watchlist?coinId=${id}`, { method: "DELETE" });
        if (res.status === 401) {
          router.push(`/login?callbackUrl=${encodeURIComponent(`/coin/${id}`)}`);
          return;
        }
        let d: any;
        try {
          d = await res.json();
        } catch {
          const txt = await res.text().catch(() => "");
          throw new Error(txt || `Failed to remove (HTTP ${res.status})`);
        }
        if (!d.success) throw new Error(d.error || `Failed to remove (HTTP ${res.status})`);
        setInWatchlist(false);
      } catch (e) {
        console.error("[watchlist remove]", e);
      }
    } else {
      try {
        const res = await fetch("/api/watchlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            coinId: id, coinName: data.market.name,
            symbol: data.market.symbol, image: data.market.image,
          }),
        });
        if (res.status === 401) {
          router.push(`/login?callbackUrl=${encodeURIComponent(`/coin/${id}`)}`);
          return;
        }
        let d: any;
        try {
          d = await res.json();
        } catch {
          const txt = await res.text().catch(() => "");
          throw new Error(txt || `Failed to add (HTTP ${res.status})`);
        }
        if (!d.success) throw new Error(d.error || `Failed to add (HTTP ${res.status})`);
        setInWatchlist(true);
      } catch (e) {
        console.error("[watchlist add]", e);
      }
    }
  }

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="h-16" />
          <Skeleton className="h-64" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-64" />
          <Skeleton className="h-48" />
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="max-w-6xl mx-auto px-4 py-16 text-center">
      <p className="text-red-400 mb-4">{error}</p>
      <button onClick={() => router.back()} className="text-accent-cyan hover:underline text-sm">← Go back</button>
    </div>
  );

  if (!data) return null;

  const { detail, market, history, risk, dex } = data;
  const change24h = market.price_change_percentage_24h ?? 0;
  const change7d = market.price_change_percentage_7d_in_currency ?? 0;
  const isUp = change24h >= 0;

  // Filter history for selected period
  const now = Date.now();
  const periodMs = period * 24 * 60 * 60 * 1000;
  const filteredHistory = history.filter((p) => p.timestamp >= now - periodMs);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Back */}
      <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-slate-300 text-sm mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          {market.image && (
            <div className="w-14 h-14 rounded-full overflow-hidden bg-bg-elevated flex-shrink-0">
              <Image src={market.image} alt={market.name} width={56} height={56} className="object-cover" />
            </div>
          )}
          <div>
            <h1 className="font-display font-bold text-2xl text-slate-100">{market.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-slate-500 font-mono uppercase">{market.symbol}</span>
              {detail.genesis_date && (
                <span className="text-xs text-slate-600">· {formatAge(new Date(detail.genesis_date).getTime())}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => setShowAlertForm(!showAlertForm)}
            className="flex items-center gap-2 px-4 py-2 bg-bg-card border border-bg-border rounded-lg text-sm text-slate-400 hover:text-accent-cyan hover:border-accent-cyan/30 transition-all">
            <Bell className="w-4 h-4" /> Alert
          </button>
          <button onClick={toggleWatchlist}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm border transition-all ${
              inWatchlist
                ? "bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan"
                : "bg-bg-card border-bg-border text-slate-400 hover:text-slate-200"
            }`}>
            {inWatchlist ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            {inWatchlist ? "Saved" : "Watchlist"}
          </button>
        </div>
      </div>

      {/* Alert form inline */}
      {showAlertForm && (
        <div className="mb-6 animate-slide-up">
          <AlertForm coinId={id} coinName={market.name} onSuccess={() => setShowAlertForm(false)} />
        </div>
      )}

      {/* Price hero */}
      <div className="bg-bg-card border border-bg-border rounded-xl p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-2">
          <div>
            <p className="text-4xl font-display font-bold text-slate-100">{formatCurrency(market.current_price)}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className={`flex items-center gap-1 text-sm font-mono font-semibold ${isUp ? "text-accent-green" : "text-accent-red"}`}>
                {isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {formatPercent(change24h)} (24h)
              </span>
              <span className={`text-sm font-mono ${change7d >= 0 ? "text-accent-green" : "text-accent-red"}`}>
                {formatPercent(change7d)} (7d)
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-right">
            <div>
              <p className="text-xs text-slate-600">24h High</p>
              <p className="text-sm font-mono font-semibold text-slate-300">{formatCurrency(market.high_24h)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-600">24h Low</p>
              <p className="text-sm font-mono font-semibold text-slate-300">{formatCurrency(market.low_24h)}</p>
            </div>
          </div>
        </div>

        {/* Period selector */}
        <div className="flex gap-2 mb-4">
          {PERIODS.map((p) => (
            <button key={p.days} onClick={() => setPeriod(p.days)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                period === p.days
                  ? "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/30"
                  : "text-slate-500 hover:text-slate-300"
              }`}>
              {p.label}
            </button>
          ))}
        </div>

        <PriceChart data={filteredHistory} height={220} />
      </div>

      {/* Tab Nav */}
      <div className="flex gap-1 mb-6 bg-bg-card border border-bg-border rounded-xl p-1">
        {(["overview", "risk", "alerts"] as const).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              activeTab === tab
                ? "bg-accent-cyan/10 text-accent-cyan"
                : "text-slate-500 hover:text-slate-300"
            }`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Volume chart */}
            <div className="bg-bg-card border border-bg-border rounded-xl p-5">
              <h3 className="font-display font-semibold text-slate-200 mb-4">Volume Trend (30d)</h3>
              <VolumeChart data={history.slice(-30)} height={160} />
            </div>

            {/* Market stats */}
            <div className="bg-bg-card border border-bg-border rounded-xl p-5">
              <h3 className="font-display font-semibold text-slate-200 mb-4">Market Data</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Market Cap", value: formatCurrency(market.market_cap, true) },
                  { label: "24h Volume", value: formatCurrency(market.total_volume, true) },
                  { label: "Circulating Supply", value: formatNumber(market.circulating_supply) + " " + market.symbol.toUpperCase() },
                  { label: "Total Supply", value: market.total_supply ? formatNumber(market.total_supply) : "∞" },
                  { label: "All Time High", value: formatCurrency(market.ath) },
                  { label: "ATH Change", value: formatPercent(market.ath_change_percentage) },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-bg-elevated rounded-lg p-3">
                    <p className="text-xs text-slate-600 mb-1">{label}</p>
                    <p className="text-sm font-mono font-semibold text-slate-200 truncate">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* DEX Data */}
            {dex && (
              <div className="bg-bg-card border border-bg-border rounded-xl p-5">
                <h3 className="font-display font-semibold text-slate-200 mb-4">DEX Data</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Liquidity (USD)", value: formatCurrency(dex.liquidity?.usd ?? 0, true) },
                    { label: "DEX Volume 24h", value: formatCurrency(dex.volume?.h24 ?? 0, true) },
                    { label: "Price (USD)", value: formatCurrency(parseFloat(dex.priceUsd || "0")) },
                    { label: "FDV", value: formatCurrency(dex.fdv ?? 0, true) },
                    { label: "24h Buys", value: String(dex.txns?.h24?.buys ?? "N/A") },
                    { label: "24h Sells", value: String(dex.txns?.h24?.sells ?? "N/A") },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-bg-elevated rounded-lg p-3">
                      <p className="text-xs text-slate-600 mb-1">{label}</p>
                      <p className="text-sm font-mono font-semibold text-slate-200">{value}</p>
                    </div>
                  ))}
                </div>
                <a href={dex.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-accent-cyan mt-3 hover:underline">
                  View on Dexscreener <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            {/* About */}
            {detail.description?.en && (
              <div className="bg-bg-card border border-bg-border rounded-xl p-5">
                <h3 className="font-display font-semibold text-slate-200 mb-3">About</h3>
                <p className="text-sm text-slate-400 leading-relaxed line-clamp-6"
                  dangerouslySetInnerHTML={{ __html: detail.description.en.replace(/<[^>]*>/g, "").slice(0, 600) + "..." }} />
              </div>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-5">
            <RiskScoreCard risk={risk} />
            <SafetySignals risk={risk} dex={dex} detail={detail} />

            {/* Community */}
            <div className="bg-bg-card border border-bg-border rounded-xl p-5">
              <h3 className="font-display font-semibold text-slate-200 mb-4">Community</h3>
              <div className="space-y-3">
                {detail.community_data?.twitter_followers > 0 && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Twitter className="w-4 h-4 text-sky-400" /> Twitter
                    </div>
                    <span className="text-sm font-mono text-slate-300">{formatNumber(detail.community_data.twitter_followers)}</span>
                  </div>
                )}
                {(detail.community_data?.telegram_channel_user_count ?? 0) > 0 && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <MessageCircle className="w-4 h-4 text-blue-400" /> Telegram
                    </div>
                    <span className="text-sm font-mono text-slate-300">{formatNumber(detail.community_data.telegram_channel_user_count ?? 0)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Links */}
            <div className="bg-bg-card border border-bg-border rounded-xl p-5">
              <h3 className="font-display font-semibold text-slate-200 mb-4">Links</h3>
              <div className="space-y-2">
                {detail.links?.homepage?.[0] && (
                  <a href={detail.links.homepage[0]} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-slate-400 hover:text-accent-cyan transition-colors">
                    <Globe className="w-4 h-4" /> Website <ExternalLink className="w-3 h-3 ml-auto" />
                  </a>
                )}
                {detail.links?.twitter_screen_name && (
                  <a href={`https://twitter.com/${detail.links.twitter_screen_name}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-slate-400 hover:text-accent-cyan transition-colors">
                    <Twitter className="w-4 h-4" /> Twitter <ExternalLink className="w-3 h-3 ml-auto" />
                  </a>
                )}
                {detail.links?.repos_url?.github?.[0] && (
                  <a href={detail.links.repos_url.github[0]} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-slate-400 hover:text-accent-cyan transition-colors">
                    <Github className="w-4 h-4" /> GitHub <ExternalLink className="w-3 h-3 ml-auto" />
                  </a>
                )}
              </div>
            </div>

            {/* Tags */}
            {risk.tags.length > 0 && (
              <div className="bg-bg-card border border-bg-border rounded-xl p-5">
                <h3 className="font-display font-semibold text-slate-200 mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {risk.tags.map((tag) => <TagBadge key={tag} tag={tag} />)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "risk" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RiskScoreCard risk={risk} />
          <SafetySignals risk={risk} dex={dex} detail={detail} />
          <div className="lg:col-span-2 bg-bg-card border border-bg-border rounded-xl p-5">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-accent-amber flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-slate-200 mb-2">Risk Score Methodology</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  This risk score is calculated using 7 weighted factors derived from on-chain and market data.
                  Each factor contributes a weighted score between 0 (safest) and 100 (riskiest).
                  The final score is a weighted average. <strong className="text-accent-amber">Higher score = higher risk.</strong>
                  This is an algorithmic estimate and does not constitute financial advice.
                  Always verify data independently before making investment decisions.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "alerts" && (
        <div className="max-w-xl">
          <AlertForm coinId={id} coinName={market.name} />
        </div>
      )}
    </div>
  );
}
