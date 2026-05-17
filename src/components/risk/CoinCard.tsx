"use client";
import Link from "next/link";
import Image from "next/image";
import { EnrichedCoin } from "@/types";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { TagBadge } from "@/components/ui/TagBadge";
import { SparklineChart } from "@/components/charts/SparklineChart";
import { formatCurrency, formatPercent, formatNumber } from "@/lib/utils/format";
import { Bookmark, BookmarkCheck } from "lucide-react";

interface Props {
  coin: EnrichedCoin;
  onWatchlist?: boolean;
  onToggleWatchlist?: (coin: EnrichedCoin) => void;
}

export function CoinCard({ coin, onWatchlist, onToggleWatchlist }: Props) {
  const { market, risk } = coin;
  const change = market.price_change_percentage_24h ?? 0;
  const isUp = change >= 0;
  const sparkline = market.sparkline_in_7d?.price;

  return (
    <Link href={`/coin/${market.id}`}>
      <div className="group bg-bg-card border border-bg-border rounded-xl p-4 hover:border-accent-cyan/30 hover:bg-bg-elevated transition-all duration-200 cursor-pointer relative overflow-hidden">
        {/* Subtle glow on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(0,229,255,0.05) 0%, transparent 60%)" }} />

        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3 min-w-0">
            {market.image && (
              <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 bg-bg-elevated">
                <Image
                  src={market.image} alt={market.name}
                  width={36} height={36} className="object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              </div>
            )}
            <div className="min-w-0">
              <p className="font-display font-semibold text-sm text-slate-200 truncate">{market.name}</p>
              <p className="text-xs text-slate-500 uppercase font-mono">{market.symbol}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <RiskBadge level={risk.riskLevel} score={risk.totalScore} size="sm" />
            {onToggleWatchlist && (
              <button
                onClick={(e) => { e.preventDefault(); onToggleWatchlist(coin); }}
                className="p-1.5 rounded-lg hover:bg-bg-elevated transition-colors text-slate-500 hover:text-accent-cyan"
              >
                {onWatchlist
                  ? <BookmarkCheck className="w-4 h-4 text-accent-cyan" />
                  : <Bookmark className="w-4 h-4" />
                }
              </button>
            )}
          </div>
        </div>

        {/* Price + Change */}
        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="text-lg font-mono font-bold text-slate-100">{formatCurrency(market.current_price)}</p>
            <p className={`text-xs font-mono font-semibold ${isUp ? "text-accent-green" : "text-accent-red"}`}>
              {formatPercent(change)}
            </p>
          </div>
          {sparkline && (
            <div className="w-24">
              <SparklineChart data={sparkline} positive={isUp} height={36} />
            </div>
          )}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-bg-elevated rounded-lg p-2.5">
            <p className="text-xs text-slate-600 mb-0.5">Market Cap</p>
            <p className="text-xs font-mono font-semibold text-slate-300">{formatCurrency(market.market_cap, true)}</p>
          </div>
          <div className="bg-bg-elevated rounded-lg p-2.5">
            <p className="text-xs text-slate-600 mb-0.5">Volume 24h</p>
            <p className="text-xs font-mono font-semibold text-slate-300">{formatCurrency(market.total_volume, true)}</p>
          </div>
        </div>

        {/* Tags */}
        {risk.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {risk.tags.slice(0, 3).map((tag) => <TagBadge key={tag} tag={tag} />)}
            {risk.tags.length > 3 && (
              <span className="text-xs text-slate-600">+{risk.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
