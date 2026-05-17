import { CoinMarketData, CoinDetail, DexPair, RiskScore, RiskFactor, CoinTag, RiskLevel } from "@/types";

const WEIGHTS = {
  liquidity: 0.20,
  volumeTrend: 0.15,
  marketCapStability: 0.15,
  volatility: 0.20,
  tokenAge: 0.10,
  communityStrength: 0.10,
  developerActivity: 0.10,
};

function clamp(val: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, val));
}

function calcLiquidityScore(market: CoinMarketData, dex?: DexPair | null): RiskFactor {
  let score = 50;
  let signal: RiskFactor["signal"] = "neutral";
  let description = "Moderate liquidity levels.";

  const vol = market.total_volume;
  const mcap = market.market_cap;
  const dexLiq = dex?.liquidity?.usd ?? 0;

  const volToMcap = mcap > 0 ? vol / mcap : 0;

  if (dexLiq > 5_000_000 || volToMcap > 0.3) {
    score = 15; signal = "positive"; description = "High liquidity. Easy to enter/exit positions.";
  } else if (dexLiq > 500_000 || volToMcap > 0.1) {
    score = 35; signal = "positive"; description = "Adequate liquidity for most trade sizes.";
  } else if (dexLiq > 100_000 || volToMcap > 0.05) {
    score = 55; signal = "neutral"; description = "Moderate liquidity. Large orders may have slippage.";
  } else if (dexLiq > 10_000 || vol > 100_000) {
    score = 75; signal = "negative"; description = "Low liquidity. High slippage risk on larger orders.";
  } else {
    score = 92; signal = "negative"; description = "Very low liquidity. Extremely high slippage risk.";
  }

  return { name: "Liquidity", score, weight: WEIGHTS.liquidity, label: "Liquidity Depth", description, signal };
}

function calcVolumeTrendScore(market: CoinMarketData, dex?: DexPair | null): RiskFactor {
  let score = 50;
  let signal: RiskFactor["signal"] = "neutral";
  let description = "Volume is in a normal range.";

  const vol24h = market.total_volume;
  const mcap = market.market_cap;
  const priceChange = Math.abs(market.price_change_percentage_24h ?? 0);
  const dexVol = dex?.volume?.h24 ?? 0;

  // Suspicious: huge price move with thin volume
  if (priceChange > 50 && vol24h < mcap * 0.01) {
    score = 90; signal = "negative";
    description = "Extreme price move with very low volume — possible pump/manipulation.";
  } else if (priceChange > 30 && vol24h > mcap * 0.5) {
    score = 80; signal = "negative";
    description = "Massive volume spike with large price move — high volatility event.";
  } else if (vol24h > mcap * 0.3 || dexVol > 1_000_000) {
    score = 20; signal = "positive";
    description = "High volume relative to market cap — strong market interest.";
  } else if (vol24h > mcap * 0.1) {
    score = 35; signal = "positive"; description = "Healthy volume activity.";
  } else if (vol24h < mcap * 0.01) {
    score = 72; signal = "negative"; description = "Very low trading volume — illiquid market.";
  }

  return { name: "VolumeTrend", score, weight: WEIGHTS.volumeTrend, label: "Volume Trend", description, signal };
}

function calcMarketCapScore(market: CoinMarketData): RiskFactor {
  let score = 50;
  let signal: RiskFactor["signal"] = "neutral";
  let description = "Mid-cap project.";

  const mc = market.market_cap;

  if (mc >= 10_000_000_000) {
    score = 10; signal = "positive"; description = "Large cap ($10B+). Lower risk profile.";
  } else if (mc >= 1_000_000_000) {
    score = 25; signal = "positive"; description = "Significant market cap ($1B+). Relatively established.";
  } else if (mc >= 100_000_000) {
    score = 45; signal = "neutral"; description = "Mid-cap ($100M+). Some stability but higher risk than large caps.";
  } else if (mc >= 10_000_000) {
    score = 65; signal = "neutral"; description = "Small-cap ($10M+). Higher volatility expected.";
  } else if (mc >= 1_000_000) {
    score = 82; signal = "negative"; description = "Micro-cap (<$10M). Very high risk, subject to manipulation.";
  } else {
    score = 96; signal = "negative"; description = "Nano-cap. Extremely high risk.";
  }

  return { name: "MarketCap", score, weight: WEIGHTS.marketCapStability, label: "Market Cap Stability", description, signal };
}

function calcVolatilityScore(market: CoinMarketData): RiskFactor {
  const change24h = Math.abs(market.price_change_percentage_24h ?? 0);
  const change7d = Math.abs(market.price_change_percentage_7d_in_currency ?? 0);
  const highLowSpread = market.high_24h > 0
    ? ((market.high_24h - market.low_24h) / market.low_24h) * 100
    : 0;

  let score = 50;
  let signal: RiskFactor["signal"] = "neutral";
  let description = "Normal volatility levels.";

  const avgVol = (change24h + change7d / 7 + highLowSpread) / 3;

  if (avgVol < 2) {
    score = 15; signal = "positive"; description = "Very low volatility — stable price action.";
  } else if (avgVol < 5) {
    score = 30; signal = "positive"; description = "Low volatility. Relatively stable.";
  } else if (avgVol < 10) {
    score = 50; signal = "neutral"; description = "Moderate volatility. Expected for crypto.";
  } else if (avgVol < 20) {
    score = 70; signal = "negative"; description = "High volatility. Significant price swings.";
  } else {
    score = 90; signal = "negative"; description = "Extreme volatility. Very high risk of rapid losses.";
  }

  return { name: "Volatility", score, weight: WEIGHTS.volatility, label: "Volatility Risk", description, signal };
}

function calcTokenAgeScore(detail?: CoinDetail | null, dex?: DexPair | null): RiskFactor {
  let score = 50;
  let signal: RiskFactor["signal"] = "neutral";
  let description = "Token age unavailable.";

  const genesisDate = detail?.genesis_date;
  const dexCreated = dex?.pairCreatedAt;

  let ageDays = 0;
  if (genesisDate) ageDays = (Date.now() - new Date(genesisDate).getTime()) / 86400000;
  else if (dexCreated) ageDays = (Date.now() - dexCreated) / 86400000;

  if (ageDays === 0) {
    score = 60; signal = "neutral"; description = "Age unknown. Treat as newer project.";
  } else if (ageDays > 1825) {
    score = 10; signal = "positive"; description = "5+ year old project. Long track record.";
  } else if (ageDays > 730) {
    score = 20; signal = "positive"; description = "2+ year old project. Established presence.";
  } else if (ageDays > 365) {
    score = 35; signal = "positive"; description = "1+ year old. Some track record established.";
  } else if (ageDays > 180) {
    score = 55; signal = "neutral"; description = "6+ months old. Early-stage but not brand new.";
  } else if (ageDays > 30) {
    score = 72; signal = "negative"; description = "Under 6 months old. Limited track record.";
  } else {
    score = 92; signal = "negative"; description = "Brand new token (< 30 days). Very high risk.";
  }

  return { name: "TokenAge", score, weight: WEIGHTS.tokenAge, label: "Token Age", description, signal };
}

function calcCommunityScore(detail?: CoinDetail | null): RiskFactor {
  if (!detail) {
    return { name: "Community", score: 50, weight: WEIGHTS.communityStrength, label: "Community Strength", description: "Community data not available.", signal: "neutral" };
  }

  const twitter = detail.community_data?.twitter_followers ?? 0;
  const reddit = detail.community_data?.reddit_subscribers ?? 0;
  const telegram = detail.community_data?.telegram_channel_user_count ?? 0;
  const total = twitter + reddit + telegram;

  let score = 50;
  let signal: RiskFactor["signal"] = "neutral";
  let description = "Moderate community size.";

  if (total > 2_000_000) {
    score = 10; signal = "positive"; description = "Very large community (2M+ across platforms).";
  } else if (total > 500_000) {
    score = 25; signal = "positive"; description = "Strong community (500K+).";
  } else if (total > 100_000) {
    score = 40; signal = "positive"; description = "Healthy community (100K+).";
  } else if (total > 10_000) {
    score = 60; signal = "neutral"; description = "Small but active community.";
  } else if (total > 1_000) {
    score = 75; signal = "negative"; description = "Very small community. Low adoption.";
  } else {
    score = 88; signal = "negative"; description = "Negligible community presence.";
  }

  return { name: "Community", score, weight: WEIGHTS.communityStrength, label: "Community Strength", description, signal };
}

function calcDevActivityScore(detail?: CoinDetail | null): RiskFactor {
  if (!detail) {
    return { name: "DevActivity", score: 50, weight: WEIGHTS.developerActivity, label: "Dev Activity", description: "Developer data not available.", signal: "neutral" };
  }

  const commits = detail.developer_data?.commit_count_4_weeks ?? 0;
  const stars = detail.developer_data?.stars ?? 0;
  const closedIssues = detail.developer_data?.closed_issues ?? 0;

  let score = 50;
  let signal: RiskFactor["signal"] = "neutral";
  let description = "Moderate developer activity.";

  const activity = commits + Math.floor(stars / 10) + Math.floor(closedIssues / 5);

  if (activity > 500) {
    score = 10; signal = "positive"; description = "Very active development. High commit frequency.";
  } else if (activity > 100) {
    score = 25; signal = "positive"; description = "Active development team.";
  } else if (activity > 30) {
    score = 45; signal = "neutral"; description = "Moderate development activity.";
  } else if (activity > 5) {
    score = 70; signal = "negative"; description = "Low developer activity. Possible stagnation.";
  } else {
    score = 88; signal = "negative"; description = "No recent developer activity. Abandoned project risk.";
  }

  return { name: "DevActivity", score, weight: WEIGHTS.developerActivity, label: "Dev Activity", description, signal };
}

function generateTags(market: CoinMarketData, risk: number, factors: RiskFactor[], dex?: DexPair | null): CoinTag[] {
  const tags: CoinTag[] = [];
  const ageDays = dex?.pairCreatedAt ? (Date.now() - dex.pairCreatedAt) / 86400000 : Infinity;

  if (ageDays < 7) tags.push("New");
  if (market.total_volume > market.market_cap * 0.3) tags.push("High Volume");
  if (market.market_cap >= 10_000_000_000) tags.push("Large Cap");
  if (market.market_cap < 10_000_000) tags.push("Micro Cap");

  const volFactor = factors.find((f) => f.name === "Volatility");
  if (volFactor && volFactor.score > 70) tags.push("Volatile");
  if (volFactor && volFactor.score < 30) tags.push("Stable");

  const liqFactor = factors.find((f) => f.name === "Liquidity");
  if (liqFactor && liqFactor.score > 75) tags.push("Low Liquidity");

  const commFactor = factors.find((f) => f.name === "Community");
  if (commFactor && commFactor.score < 30) tags.push("Strong Community");

  const devFactor = factors.find((f) => f.name === "DevActivity");
  if (devFactor && devFactor.score < 30) tags.push("Dev Active");

  const volTrend = factors.find((f) => f.name === "VolumeTrend");
  if (volTrend && volTrend.score < 30) tags.push("Trending");

  if (risk >= 70) tags.push("High Risk");
  if (risk >= 60) tags.push("Potential Risk");

  return Array.from(new Set(tags));
}

function generateSummary(riskLevel: RiskLevel, score: number, factors: RiskFactor[]): string {
  const topRisks = factors
    .filter((f) => f.signal === "negative")
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  const topPositives = factors
    .filter((f) => f.signal === "positive")
    .sort((a, b) => a.score - b.score)
    .slice(0, 2);

  if (riskLevel === "low") {
    return `Low risk score (${score}/100). ${topPositives.map((f) => f.description).join(" ")}`;
  } else if (riskLevel === "medium") {
    return `Medium risk score (${score}/100). Some concerns: ${topRisks.map((f) => f.description).join(" ")}`;
  } else {
    return `High risk score (${score}/100). Key risks: ${topRisks.map((f) => f.description).join(" ")} — Exercise extreme caution.`;
  }
}

export function calculateRiskScore(
  market: CoinMarketData,
  detail?: CoinDetail | null,
  dex?: DexPair | null
): RiskScore {
  const factors: RiskFactor[] = [
    calcLiquidityScore(market, dex),
    calcVolumeTrendScore(market, dex),
    calcMarketCapScore(market),
    calcVolatilityScore(market),
    calcTokenAgeScore(detail, dex),
    calcCommunityScore(detail),
    calcDevActivityScore(detail),
  ];

  const weightedScore = factors.reduce((acc, f) => acc + f.score * f.weight, 0);
  const totalScore = clamp(Math.round(weightedScore));

  const riskLevel: RiskLevel = totalScore < 35 ? "low" : totalScore < 65 ? "medium" : "high";

  const tags = generateTags(market, totalScore, factors, dex);
  const summary = generateSummary(riskLevel, totalScore, factors);

  return {
    coinId: market.id,
    totalScore,
    riskLevel,
    factors,
    tags,
    summary,
    calculatedAt: new Date().toISOString(),
  };
}
