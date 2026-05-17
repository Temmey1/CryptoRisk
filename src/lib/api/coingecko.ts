import axios from "axios";
import { CoinMarketData, CoinDetail, PriceHistoryPoint } from "@/types";
import { getCache, setCache } from "@/lib/utils/cache";

const BASE_URL = "https://api.coingecko.com/api/v3";
const API_KEY = process.env.COINGECKO_API_KEY;

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: API_KEY ? { "x-cg-demo-api-key": API_KEY } : {},
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    if (status === 429) throw new Error("CoinGecko rate limit reached. Please wait.");
    if (status === 404) throw new Error("Coin not found on CoinGecko.");
    throw new Error(err.response?.data?.error || "CoinGecko API error");
  }
);

export function isCoinGeckoRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.toLowerCase().includes("coingecko rate limit");
}

export async function getTopCoins(page = 1, perPage = 50, sparkline = true): Promise<CoinMarketData[]> {
  const cacheKey = `coingecko:markets:${page}:${perPage}`;
  const cached = getCache<CoinMarketData[]>(cacheKey);
  if (cached) return cached.data;

  const { data } = await client.get<CoinMarketData[]>("/coins/markets", {
    params: { vs_currency: "usd", order: "market_cap_desc", per_page: perPage, page, sparkline, price_change_percentage: "7d" },
  });

  setCache(cacheKey, data, 60 * 1000);
  return data;
}

export async function getCoinDetail(coinId: string): Promise<CoinDetail> {
  const cacheKey = `coingecko:detail:${coinId}`;
  const cached = getCache<CoinDetail>(cacheKey);
  if (cached) return cached.data;

  const { data } = await client.get<CoinDetail>(`/coins/${coinId}`, {
    params: { localization: false, tickers: false, market_data: true, community_data: true, developer_data: true },
  });

  setCache(cacheKey, data, 120 * 1000);
  return data;
}

export async function getCoinHistory(coinId: string, days: number): Promise<PriceHistoryPoint[]> {
  const cacheKey = `coingecko:history:${coinId}:${days}`;
  const cached = getCache<PriceHistoryPoint[]>(cacheKey);
  if (cached) return cached.data;

  const { data } = await client.get(`/coins/${coinId}/market_chart`, {
    params: { vs_currency: "usd", days, interval: days <= 1 ? "hourly" : "daily" },
  });

  const points: PriceHistoryPoint[] = data.prices.map(
    ([ts, price]: [number, number], i: number) => ({
      timestamp: ts,
      price,
      volume: data.total_volumes[i]?.[1] ?? 0,
      market_cap: data.market_caps[i]?.[1] ?? 0,
    })
  );

  setCache(cacheKey, points, 300 * 1000);
  return points;
}

export interface GlobalStats {
  total_market_cap: number;
  total_volume: number;
  market_cap_change_percentage_24h_usd: number;
  active_cryptocurrencies: number;
  btc_dominance: number;
}

export async function getGlobalStats(): Promise<GlobalStats> {
  const cacheKey = "coingecko:global";
  const cached = getCache<GlobalStats>(cacheKey);
  if (cached) return cached.data;

  const { data } = await client.get("/global");
  const g = data.data;
  const result: GlobalStats = {
    total_market_cap: g.total_market_cap?.usd ?? 0,
    total_volume: g.total_volume?.usd ?? 0,
    market_cap_change_percentage_24h_usd: g.market_cap_change_percentage_24h_usd ?? 0,
    active_cryptocurrencies: g.active_cryptocurrencies ?? 0,
    btc_dominance: g.market_cap_percentage?.btc ?? 0,
  };

  setCache(cacheKey, result, 120 * 1000);
  return result;
}

export async function searchCoins(query: string): Promise<{ id: string; name: string; symbol: string; thumb: string }[]> {
  const { data } = await client.get("/search", { params: { query } });
  return data.coins?.slice(0, 10) ?? [];
}
