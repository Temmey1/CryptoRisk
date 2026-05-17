export interface CoinMarketData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d_in_currency?: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  atl: number;
  last_updated: string;
  sparkline_in_7d?: { price: number[] };
}

export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  image: { large: string; small: string; thumb: string };
  description: { en: string };
  genesis_date: string | null;
  platforms: Record<string, string>;
  categories: string[];
  links: {
    homepage: string[];
    blockchain_site: string[];
    twitter_screen_name: string;
    telegram_channel_identifier: string;
    repos_url: { github: string[] };
  };
  developer_data: {
    forks: number;
    stars: number;
    subscribers: number;
    total_issues: number;
    closed_issues: number;
    commit_count_4_weeks: number;
  };
  community_data: {
    twitter_followers: number;
    telegram_channel_user_count: number | null;
    reddit_subscribers: number;
  };
  market_data: {
    current_price: { usd: number };
    market_cap: { usd: number };
    total_volume: { usd: number };
    price_change_percentage_24h: number;
    price_change_percentage_7d: number;
    price_change_percentage_30d: number;
    total_supply: number | null;
    circulating_supply: number;
    high_24h: { usd: number };
    low_24h: { usd: number };
    ath: { usd: number };
    ath_change_percentage: { usd: number };
  };
}

export interface PriceHistoryPoint {
  timestamp: number;
  price: number;
  volume: number;
  market_cap: number;
}

export interface DexPair {
  chainId: string;
  dexId: string;
  url: string;
  pairAddress: string;
  baseToken: { address: string; name: string; symbol: string };
  quoteToken: { address: string; name: string; symbol: string };
  priceUsd: string;
  volume: { h24: number; h6: number; h1: number; m5: number };
  priceChange: { m5: number; h1: number; h6: number; h24: number };
  liquidity: { usd: number; base: number; quote: number };
  fdv: number;
  pairCreatedAt: number;
  txns: { h24: { buys: number; sells: number } };
}

export type RiskLevel = "low" | "medium" | "high";

export interface RiskFactor {
  name: string;
  score: number;
  weight: number;
  label: string;
  description: string;
  signal: "positive" | "neutral" | "negative";
}

export interface RiskScore {
  coinId: string;
  totalScore: number;
  riskLevel: RiskLevel;
  factors: RiskFactor[];
  tags: CoinTag[];
  summary: string;
  calculatedAt: string;
}

export type CoinTag =
  | "New"
  | "High Volume"
  | "Low Liquidity"
  | "Volatile"
  | "Stable"
  | "Trending"
  | "Potential Risk"
  | "Strong Community"
  | "Dev Active"
  | "Large Cap"
  | "Micro Cap"
  | "High Risk";

export interface EnrichedCoin {
  market: CoinMarketData;
  risk: RiskScore;
  dex?: DexPair | null;
}

export type AlertType = "volume_spike" | "new_listing" | "risk_change" | "price_change";

export interface AlertSubscription {
  _id?: string;
  email: string;
  coinId?: string;
  coinName?: string;
  alertType: AlertType;
  threshold?: number;
  active: boolean;
  createdAt: string;
  lastTriggered?: string;
}

export interface WatchlistItem {
  coinId: string;
  coinName: string;
  symbol: string;
  image: string;
  addedAt: string;
  notes?: string;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  error?: string;
  cached?: boolean;
}

export interface CoinFilters {
  riskLevel?: RiskLevel;
  tags?: CoinTag[];
  minMarketCap?: number;
  search?: string;
  sort?: "risk_asc" | "risk_desc" | "volume_desc" | "market_cap_desc" | "price_change_desc";
  page?: number;
  pageSize?: number;
}
