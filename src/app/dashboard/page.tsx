"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { EnrichedCoin, CoinFilters, RiskLevel } from "@/types";
import { CoinCard } from "@/components/risk/CoinCard";
import { CoinCardSkeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { Search, SlidersHorizontal, TrendingUp, Shield, AlertTriangle, Globe, X } from "lucide-react";

interface GlobalStats {
  total_market_cap: number;
  total_volume: number;
  market_cap_change_percentage_24h_usd: number;
  active_cryptocurrencies: number;
  btc_dominance: number;
}

interface RiskSummary {
  low: number; medium: number; high: number; avgScore: number;
}

const RISK_OPTIONS: { value: RiskLevel | ""; label: string }[] = [
  { value: "", label: "All Risks" },
  { value: "low", label: "Low Risk" },
  { value: "medium", label: "Medium Risk" },
  { value: "high", label: "High Risk" },
];

const SORT_OPTIONS = [
  { value: "market_cap_desc", label: "Market Cap" },
  { value: "risk_asc", label: "Safest First" },
  { value: "risk_desc", label: "Riskiest First" },
  { value: "volume_desc", label: "Highest Volume" },
  { value: "price_change_desc", label: "Most Volatile" },
];

export default function Dashboard() {
  const router = useRouter();
  const [coins, setCoins] = useState<EnrichedCoin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<CoinFilters>({
    sort: "market_cap_desc", page: 1, pageSize: 20,
  });
  const [search, setSearch] = useState("");
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [globalStats, setGlobalStats] = useState<GlobalStats | null>(null);
  const [riskSummary, setRiskSummary] = useState<RiskSummary | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const fetchCoins = useCallback(async (f: CoinFilters, append = false) => {
    if (!append) setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (f.riskLevel) params.set("riskLevel", f.riskLevel);
      if (f.search) params.set("search", f.search);
      if (f.sort) params.set("sort", f.sort);
      params.set("page", String(f.page || 1));
      params.set("pageSize", String(f.pageSize || 20));

      const res = await fetch(`/api/coins?${params}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setCoins((prev) => append ? [...prev, ...data.data] : data.data);
      setTotal(data.total);
      setHasMore(data.hasMore);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load coins");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoins(filters);
  }, [filters, fetchCoins]);

  useEffect(() => {
    fetch("/api/risk?type=global").then((r) => r.json()).then((d) => { if (d.success) setGlobalStats(d.data); });
    fetch("/api/risk?type=summary").then((r) => r.json()).then((d) => { if (d.success) setRiskSummary(d.data); });
    fetch("/api/watchlist").then((r) => r.json()).then((d) => {
      if (d.success) setWatchlist(new Set(d.data.map((i: { coinId: string }) => i.coinId)));
    });
  }, []);

  function handleSearch(val: string) {
    setSearch(val);
    setFilters((f) => ({ ...f, search: val, page: 1 }));
  }

  function handleRiskFilter(level: RiskLevel | "") {
    setFilters((f) => ({ ...f, riskLevel: level || undefined, page: 1 }));
  }

  function handleSort(sort: CoinFilters["sort"]) {
    setFilters((f) => ({ ...f, sort, page: 1 }));
  }

  function loadMore() {
    const nextPage = (filters.page || 1) + 1;
    setFilters((f) => ({ ...f, page: nextPage }));
    fetchCoins({ ...filters, page: nextPage }, true);
  }

  async function toggleWatchlist(coin: EnrichedCoin) {
    const inList = watchlist.has(coin.market.id);
    if (inList) {
      try {
        const res = await fetch(`/api/watchlist?coinId=${coin.market.id}`, { method: "DELETE" });
        if (res.status === 401) {
          router.push(`/login?callbackUrl=${encodeURIComponent("/dashboard")}`);
          return;
        }
        let data: any;
        try {
          data = await res.json();
        } catch {
          const txt = await res.text().catch(() => "");
          throw new Error(txt || `Failed to remove (HTTP ${res.status})`);
        }
        if (!data.success) throw new Error(data.error || `Failed to remove (HTTP ${res.status})`);
        setWatchlist((prev) => { const n = new Set(prev); n.delete(coin.market.id); return n; });
      } catch (e) {
        console.error("[watchlist remove]", e);
      }
    } else {
      try {
        const res = await fetch("/api/watchlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            coinId: coin.market.id, coinName: coin.market.name,
            symbol: coin.market.symbol, image: coin.market.image,
          }),
        });
        if (res.status === 401) {
          router.push(`/login?callbackUrl=${encodeURIComponent("/dashboard")}`);
          return;
        }
        let data: any;
        try {
          data = await res.json();
        } catch {
          const txt = await res.text().catch(() => "");
          throw new Error(txt || `Failed to add (HTTP ${res.status})`);
        }
        if (!data.success) throw new Error(data.error || `Failed to add (HTTP ${res.status})`);
        setWatchlist((prev) => new Set(Array.from(prev).concat([coin.market.id])));
      } catch (e) {
        console.error("[watchlist add]", e);
      }
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Global Stats */}
      {globalStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Total Market Cap" icon={Globe}
            value={formatCurrency(globalStats.total_market_cap, true)}
            trend={globalStats.market_cap_change_percentage_24h_usd}
            accent="cyan"
          />
          <StatCard label="24h Volume" icon={TrendingUp} value={formatCurrency(globalStats.total_volume, true)} accent="cyan" />
          <StatCard label="BTC Dominance" value={`${globalStats.btc_dominance.toFixed(1)}%`} accent="amber" />
          <StatCard label="Active Coins" value={globalStats.active_cryptocurrencies.toLocaleString()} accent="cyan" />
        </div>
      )}

      {/* Risk Summary */}
      {riskSummary && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          <button onClick={() => handleRiskFilter("low")} className="bg-risk-low border border-risk-low rounded-xl p-4 text-center hover:opacity-80 transition-opacity cursor-pointer">
            <Shield className="w-5 h-5 text-accent-green mx-auto mb-2" />
            <p className="text-2xl font-display font-bold text-accent-green">{riskSummary.low}</p>
            <p className="text-xs text-slate-500">Low Risk</p>
          </button>
          <button onClick={() => handleRiskFilter("medium")} className="bg-risk-medium border border-risk-medium rounded-xl p-4 text-center hover:opacity-80 transition-opacity cursor-pointer">
            <TrendingUp className="w-5 h-5 text-accent-amber mx-auto mb-2" />
            <p className="text-2xl font-display font-bold text-accent-amber">{riskSummary.medium}</p>
            <p className="text-xs text-slate-500">Medium Risk</p>
          </button>
          <button onClick={() => handleRiskFilter("high")} className="bg-risk-high border border-risk-high rounded-xl p-4 text-center hover:opacity-80 transition-opacity cursor-pointer">
            <AlertTriangle className="w-5 h-5 text-accent-red mx-auto mb-2" />
            <p className="text-2xl font-display font-bold text-accent-red">{riskSummary.high}</p>
            <p className="text-xs text-slate-500">High Risk</p>
          </button>
        </div>
      )}

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text" value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search coins..."
            className="w-full bg-bg-card border border-bg-border rounded-lg pl-9 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-accent-cyan/50 transition-colors"
          />
          {search && (
            <button onClick={() => handleSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          {RISK_OPTIONS.map((o) => (
            <button key={o.value} onClick={() => handleRiskFilter(o.value as RiskLevel | "")}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                (filters.riskLevel || "") === o.value
                  ? "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/30"
                  : "bg-bg-card border border-bg-border text-slate-400 hover:text-slate-200"
              }`}>
              {o.label}
            </button>
          ))}
        </div>

        <button onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-2 bg-bg-card border border-bg-border rounded-lg text-xs text-slate-400 hover:text-slate-200 transition-colors">
          <SlidersHorizontal className="w-4 h-4" />
          Sort
        </button>
      </div>

      {/* Sort options */}
      {showFilters && (
        <div className="flex flex-wrap gap-2 mb-6 p-4 bg-bg-card border border-bg-border rounded-xl animate-slide-up">
          {SORT_OPTIONS.map((o) => (
            <button key={o.value} onClick={() => { handleSort(o.value as CoinFilters["sort"]); setShowFilters(false); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filters.sort === o.value
                  ? "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/30"
                  : "bg-bg-elevated border border-bg-border text-slate-400 hover:text-slate-200"
              }`}>
              {o.label}
            </button>
          ))}
        </div>
      )}

      {/* Results header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-500">
          {loading ? "Loading..." : `${total} coins`}
          {filters.riskLevel && <span className="ml-1 text-accent-cyan">· {filters.riskLevel} risk</span>}
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center mb-6">
          <p className="text-red-400 text-sm">{error}</p>
          <button onClick={() => fetchCoins(filters)} className="text-xs text-slate-500 hover:text-slate-300 mt-2">Try again</button>
        </div>
      )}

      {/* Coins Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {loading && coins.length === 0
          ? Array.from({ length: 12 }).map((_, i) => <CoinCardSkeleton key={i} />)
          : coins.map((coin) => (
            <CoinCard
              key={coin.market.id}
              coin={coin}
              onWatchlist={watchlist.has(coin.market.id)}
              onToggleWatchlist={toggleWatchlist}
            />
          ))
        }
      </div>

      {/* Load more */}
      {hasMore && !loading && (
        <div className="text-center mt-8">
          <button onClick={loadMore}
            className="bg-bg-card border border-bg-border text-slate-300 px-8 py-3 rounded-xl text-sm hover:border-slate-600 hover:text-slate-100 transition-colors">
            Load More
          </button>
        </div>
      )}
    </div>
  );
}
