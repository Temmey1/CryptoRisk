import { NextRequest, NextResponse } from "next/server";
import { getCoinDetail, getCoinHistory, isCoinGeckoRateLimitError } from "@/lib/api/coingecko";
import { getBestPairForSymbol, searchDexPairs } from "@/lib/api/dexscreener";
import { calculateRiskScore } from "@/lib/services/riskEngine";
import { CoinDetail, CoinMarketData, PriceHistoryPoint } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    if (!id || !/^[a-z0-9-]+$/.test(id)) {
      return NextResponse.json({ success: false, error: "Invalid coin ID" }, { status: 400 });
    }

    const [detail, history] = await Promise.all([
      getCoinDetail(id),
      getCoinHistory(id, 30),
    ]);

    const dex = await getBestPairForSymbol(detail.symbol).catch(() => null);

    const marketData = {
      id: detail.id,
      symbol: detail.symbol,
      name: detail.name,
      image: detail.image?.large || "",
      current_price: detail.market_data?.current_price?.usd ?? 0,
      market_cap: detail.market_data?.market_cap?.usd ?? 0,
      market_cap_rank: 0,
      total_volume: detail.market_data?.total_volume?.usd ?? 0,
      high_24h: detail.market_data?.high_24h?.usd ?? 0,
      low_24h: detail.market_data?.low_24h?.usd ?? 0,
      price_change_24h: 0,
      price_change_percentage_24h: detail.market_data?.price_change_percentage_24h ?? 0,
      price_change_percentage_7d_in_currency: detail.market_data?.price_change_percentage_7d ?? 0,
      market_cap_change_24h: 0,
      market_cap_change_percentage_24h: 0,
      circulating_supply: detail.market_data?.circulating_supply ?? 0,
      total_supply: detail.market_data?.total_supply,
      max_supply: null,
      ath: detail.market_data?.ath?.usd ?? 0,
      ath_change_percentage: detail.market_data?.ath_change_percentage?.usd ?? 0,
      atl: 0,
      last_updated: new Date().toISOString(),
    };

    const risk = calculateRiskScore(marketData, detail, dex);

    return NextResponse.json({
      success: true,
      data: { detail, market: marketData, history, risk, dex },
    });
  } catch (err) {
    if (isCoinGeckoRateLimitError(err)) {
      try {
        const pairs = await searchDexPairs(params.id);
        const best = pairs.sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0))[0];
        if (!best) throw new Error("No DEX data found");

        const price = Number.parseFloat(best.priceUsd || "0");
        const market: CoinMarketData = {
          id: best.baseToken?.symbol?.toLowerCase() || best.baseToken?.address || best.pairAddress,
          symbol: best.baseToken?.symbol?.toLowerCase() || "",
          name: best.baseToken?.name || best.baseToken?.symbol || "Unknown",
          image: "",
          current_price: Number.isFinite(price) ? price : 0,
          market_cap: best.fdv ?? 0,
          market_cap_rank: 0,
          total_volume: best.volume?.h24 ?? 0,
          high_24h: 0,
          low_24h: 0,
          price_change_24h: 0,
          price_change_percentage_24h: best.priceChange?.h24 ?? 0,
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
        };

        const fallbackDetail: CoinDetail = {
          id: market.id,
          symbol: market.symbol,
          name: market.name,
          image: { large: "", small: "", thumb: "" },
          description: { en: "" },
          genesis_date: null,
          platforms: {},
          categories: [],
          links: {
            homepage: [],
            blockchain_site: [],
            twitter_screen_name: "",
            telegram_channel_identifier: "",
            repos_url: { github: [] },
          },
          developer_data: {
            forks: 0,
            stars: 0,
            subscribers: 0,
            total_issues: 0,
            closed_issues: 0,
            commit_count_4_weeks: 0,
          },
          community_data: {
            twitter_followers: 0,
            telegram_channel_user_count: null,
            reddit_subscribers: 0,
          },
          market_data: {
            current_price: { usd: market.current_price },
            market_cap: { usd: market.market_cap },
            total_volume: { usd: market.total_volume },
            price_change_percentage_24h: market.price_change_percentage_24h,
            price_change_percentage_7d: 0,
            price_change_percentage_30d: 0,
            total_supply: null,
            circulating_supply: 0,
            high_24h: { usd: 0 },
            low_24h: { usd: 0 },
            ath: { usd: 0 },
            ath_change_percentage: { usd: 0 },
          },
        };

        const history: PriceHistoryPoint[] = [];
        const risk = calculateRiskScore(market, fallbackDetail, best);

        return NextResponse.json({
          success: true,
          data: { detail: fallbackDetail, market, history, risk, dex: best },
        });
      } catch (fallbackErr) {
        const msg = fallbackErr instanceof Error ? fallbackErr.message : "Failed to fetch coin details";
        console.error(`[API /coins/${params.id}]`, msg);
        return NextResponse.json({ success: false, error: msg }, { status: 500 });
      }
    }
    const msg = err instanceof Error ? err.message : "Failed to fetch coin details";
    console.error(`[API /coins/${params.id}]`, msg);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
