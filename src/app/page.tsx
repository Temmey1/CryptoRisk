import Link from "next/link";
import { ArrowRight, Shield, BarChart3, Bell, Zap, TrendingUp, Lock } from "lucide-react";

const FEATURES = [
  { icon: Shield, title: "Risk Scoring", desc: "7-factor algorithmic analysis. Liquidity, volatility, age, community & more — transparent breakdowns." },
  { icon: BarChart3, title: "Live Market Data", desc: "Real-time price, volume, and market cap data from CoinGecko & Dexscreener." },
  { icon: Bell, title: "Smart Alerts", desc: "Subscribe to volume spikes, new listings, and risk level changes via email." },
  { icon: TrendingUp, title: "Safety Signals", desc: "Liquidity strength, volatility warnings, suspicious activity flags per coin." },
  { icon: Lock, title: "Transparent", desc: "Every score comes with a clear explanation — no black boxes." },
  { icon: Zap, title: "Fast & Responsive", desc: "Cached data, mobile-first UI. Works on any device." },
];

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="relative pt-20 pb-24 px-4 bg-grid">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(0,229,255,0.08) 0%, transparent 60%)" }} />

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-accent-cyan/10 border border-accent-cyan/20 rounded-full px-4 py-1.5 text-xs text-accent-cyan font-medium mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse" />
            Live data · Not financial advice
          </div>

          <h1 className="font-display font-bold text-4xl md:text-6xl text-slate-100 leading-tight mb-6">
            Crypto Risk Analysis
            <br />
            <span className="text-accent-cyan">Built Different.</span>
          </h1>

          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Data-driven risk scores for 100+ crypto projects. 7-factor analysis covering liquidity,
            volatility, age, and more — with full transparency on every score.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard"
              className="inline-flex items-center gap-2 bg-accent-cyan text-bg-base font-display font-bold px-8 py-3.5 rounded-xl hover:bg-cyan-300 transition-colors">
              View Risk Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/alerts"
              className="inline-flex items-center gap-2 bg-bg-card border border-bg-border text-slate-300 font-medium px-8 py-3.5 rounded-xl hover:border-slate-600 transition-colors">
              <Bell className="w-4 h-4" /> Set Up Alerts
            </Link>
          </div>
        </div>
      </section>

      {/* Disclaimer Banner */}
      <div className="bg-accent-amber/5 border-y border-accent-amber/20 py-3 px-4 text-center">
        <p className="text-xs text-amber-300/80">
          ⚠️ <strong className="text-amber-300">DISCLAIMER:</strong> This platform provides informational risk analysis only. 
          All scores are algorithmic estimates. <strong>This is NOT financial advice.</strong> Crypto is highly speculative. 
          Always do your own research.
        </p>
      </div>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-200 mb-3">
            Everything you need to assess risk
          </h2>
          <p className="text-slate-500">Not predictions. Not guarantees. Just transparent, data-driven signals.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-bg-card border border-bg-border rounded-xl p-5 hover:border-slate-700 transition-colors group">
              <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center mb-4 group-hover:bg-accent-cyan/15 transition-colors">
                <Icon className="w-5 h-5 text-accent-cyan" />
              </div>
              <h3 className="font-display font-semibold text-slate-200 mb-2">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Risk Scale explainer */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
        <div className="bg-bg-card border border-bg-border rounded-2xl p-8">
          <h2 className="font-display font-bold text-xl text-slate-200 mb-6 text-center">How Risk Scores Work</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { level: "Low Risk", range: "0 – 34", color: "text-accent-green", bg: "bg-risk-low", border: "border-risk-low", desc: "Relatively established projects with good liquidity, stability, and track record. Still carries risk — this is crypto." },
              { level: "Medium Risk", range: "35 – 64", color: "text-accent-amber", bg: "bg-risk-medium", border: "border-risk-medium", desc: "Some concerning factors. May have lower liquidity, high volatility, or limited history. Proceed with caution." },
              { level: "High Risk", range: "65 – 100", color: "text-accent-red", bg: "bg-risk-high", border: "border-risk-high", desc: "Multiple red flags detected. Very new, low liquidity, extreme volatility, or suspicious patterns." },
            ].map(({ level, range, color, bg, border, desc }) => (
              <div key={level} className={`rounded-xl border p-4 ${bg} ${border}`}>
                <div className={`font-display font-bold text-lg ${color} mb-1`}>{level}</div>
                <div className={`font-mono text-xs ${color} mb-3`}>Score: {range}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-slate-600 mt-6">
            Scores are calculated from 7 factors: Liquidity · Volume Trend · Market Cap · Volatility · Token Age · Community · Dev Activity
          </p>
        </div>
      </section>
    </div>
  );
}
