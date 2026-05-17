export const APP_NAME = "CryptoRisk";
export const APP_DESCRIPTION = "Data-driven crypto risk analysis platform";

export const RISK_THRESHOLDS = {
  LOW_MAX: 34,
  MEDIUM_MAX: 64,
} as const;

export const CACHE_KEYS = {
  TOP_COINS: "coingecko:markets",
  COIN_DETAIL: (id: string) => `coingecko:detail:${id}`,
  COIN_HISTORY: (id: string, days: number) => `coingecko:history:${id}:${days}`,
  GLOBAL: "coingecko:global",
  DEX_SEARCH: (q: string) => `dex:search:${q}`,
} as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 50,
} as const;

export const COINGECKO_BASE = "https://api.coingecko.com/api/v3";
export const DEXSCREENER_BASE = "https://api.dexscreener.com/latest";
