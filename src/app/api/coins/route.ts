import { NextRequest, NextResponse } from "next/server";
import { getTopCoins, isCoinGeckoRateLimitError } from "@/lib/api/coingecko";
import { getBestPairForSymbol, getNewTokens } from "@/lib/api/dexscreener";
import { calculateRiskScore } from "@/lib/services/riskEngine";
import { EnrichedCoin, CoinFilters, RiskLevel } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = Math.min(parseInt(searchParams.get("pageSize") || "20"), 50);
    const riskLevel = searchParams.get("riskLevel") as RiskLevel | null;
    const search = searchParams.get("search") || "";
    const sort = (searchParams.get("sort") as CoinFilters["sort"]) || "market_cap_desc";
    const minMarketCap = parseFloat(searchParams.get("minMarketCap") || "0");

    const perPage = Math.min(pageSize * 3, 100);
    let coins = await getTopCoins(1, perPage, true).catch(async (err) => {
      if (!isCoinGeckoRateLimitError(err)) throw err;

      const pairs = await getNewTokens();
      return pairs.slice(0, perPage).map((p) => {
        const price = Number.parseFloat(p.priceUsd || "0");
        const marketCapProxy = p.fdv ?? 0;
        return {
          id: p.baseToken?.symbol?.toLowerCase() || p.baseToken?.address || p.pairAddress,
          symbol: p.baseToken?.symbol?.toLowerCase() || "",
          name: p.baseToken?.name || p.baseToken?.symbol || "Unknown",
          image: "",
          current_price: Number.isFinite(price) ? price : 0,
          market_cap: marketCapProxy,
          market_cap_rank: 0,
          total_volume: p.volume?.h24 ?? 0,
          high_24h: 0,
          low_24h: 0,
          price_change_24h: 0,
          price_change_percentage_24h: p.priceChange?.h24 ?? 0,
          price_change_percentage_7d_in_currency: 0,
          market_cap_change_24h: 0,
          market_cap_change_percentage_24h: 0,
          circulating_supply: 0,
          total_supply: null,
          max_supply: null,
          ath: 0,
          ath_change_percentage: 0,
          atl: 0,
          last_updated: new Date().toISOString(),
          sparkline_in_7d: { price: [] },
        };
      });
    });

    let enriched: EnrichedCoin[] = await Promise.all(
      coins.map(async (market) => {
        // Only fetch DEX data for smaller caps to avoid rate limits
        const dex = market.market_cap < 500_000_000
          ? await getBestPairForSymbol(market.symbol).catch(() => null)
          : null;
        const risk = calculateRiskScore(market, null, dex);
        return { market, risk, dex };
      })
    );

    // Apply filters
    if (search) {
      const q = search.toLowerCase();
      enriched = enriched.filter(
        (c) => c.market.name.toLowerCase().includes(q) || c.market.symbol.toLowerCase().includes(q)
      );
    }
    if (riskLevel) enriched = enriched.filter((c) => c.risk.riskLevel === riskLevel);
    if (minMarketCap > 0) enriched = enriched.filter((c) => c.market.market_cap >= minMarketCap);

    // Sort
    enriched.sort((a, b) => {
      switch (sort) {
        case "risk_asc": return a.risk.totalScore - b.risk.totalScore;
        case "risk_desc": return b.risk.totalScore - a.risk.totalScore;
        case "volume_desc": return b.market.total_volume - a.market.total_volume;
        case "price_change_desc": return Math.abs(b.market.price_change_percentage_24h) - Math.abs(a.market.price_change_percentage_24h);
        default: return b.market.market_cap - a.market.market_cap;
      }
    });

    const total = enriched.length;
    const start = (page - 1) * pageSize;
    const paginated = enriched.slice(start, start + pageSize);

    return NextResponse.json({
      success: true,
      data: paginated,
      total,
      page,
      pageSize,
      hasMore: start + pageSize < total,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to fetch coins";
    console.error("[API /coins]", msg);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
