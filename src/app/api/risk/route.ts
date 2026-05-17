import { NextRequest, NextResponse } from "next/server";
import { getTopCoins } from "@/lib/api/coingecko";
import { calculateRiskScore } from "@/lib/services/riskEngine";
import { getGlobalStats } from "@/lib/api/coingecko";

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type") || "summary";
  try {
    if (type === "global") {
      const stats = await getGlobalStats();
      return NextResponse.json({ success: true, data: stats });
    }

    const coins = await getTopCoins(1, 50, false);
    const risks = coins.map((c) => ({ id: c.id, name: c.name, symbol: c.symbol, risk: calculateRiskScore(c) }));

    const summary = {
      low: risks.filter((r) => r.risk.riskLevel === "low").length,
      medium: risks.filter((r) => r.risk.riskLevel === "medium").length,
      high: risks.filter((r) => r.risk.riskLevel === "high").length,
      avgScore: Math.round(risks.reduce((a, r) => a + r.risk.totalScore, 0) / risks.length),
      safeCoins: risks.filter((r) => r.risk.riskLevel === "low").slice(0, 5).map((r) => ({ id: r.id, name: r.name, symbol: r.symbol, score: r.risk.totalScore })),
      riskiestCoins: risks.filter((r) => r.risk.riskLevel === "high").slice(0, 5).map((r) => ({ id: r.id, name: r.name, symbol: r.symbol, score: r.risk.totalScore })),
    };

    return NextResponse.json({ success: true, data: summary });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to compute risk summary" }, { status: 500 });
  }
}
