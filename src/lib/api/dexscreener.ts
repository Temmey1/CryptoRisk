import axios from "axios";
import { DexPair } from "@/types";
import { getCache, setCache } from "@/lib/utils/cache";

const BASE_URL = "https://api.dexscreener.com/latest";

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    throw new Error(err.response?.data?.error || "Dexscreener API error");
  }
);

export async function searchDexPairs(query: string): Promise<DexPair[]> {
  const cacheKey = `dex:search:${query}`;
  const cached = getCache<DexPair[]>(cacheKey);
  if (cached) return cached.data;

  const { data } = await client.get(`/dex/search?q=${encodeURIComponent(query)}`);
  const pairs: DexPair[] = data.pairs ?? [];

  setCache(cacheKey, pairs, 60 * 1000);
  return pairs;
}

export async function getTokenPairs(tokenAddress: string, chainId?: string): Promise<DexPair[]> {
  const cacheKey = `dex:token:${tokenAddress}`;
  const cached = getCache<DexPair[]>(cacheKey);
  if (cached) return cached.data;

  const { data } = await client.get(`/dex/tokens/${tokenAddress}`);
  let pairs: DexPair[] = data.pairs ?? [];
  if (chainId) pairs = pairs.filter((p) => p.chainId === chainId);

  setCache(cacheKey, pairs, 60 * 1000);
  return pairs;
}

export async function getNewTokens(): Promise<DexPair[]> {
  const cacheKey = "dex:new-tokens";
  const cached = getCache<DexPair[]>(cacheKey);
  if (cached) return cached.data;

  const { data } = await client.get("/dex/tokens/new");
  const pairs: DexPair[] = data.pairs ?? [];

  setCache(cacheKey, pairs, 120 * 1000);
  return pairs;
}

export async function getBestPairForSymbol(symbol: string): Promise<DexPair | null> {
  try {
    const pairs = await searchDexPairs(symbol);
    if (!pairs.length) return null;
    // Return the pair with highest liquidity
    return pairs.sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0))[0];
  } catch {
    return null;
  }
}
