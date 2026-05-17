export function Disclaimer() {
  return (
    <footer className="border-t border-bg-border mt-16">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-accent-amber/5 border border-accent-amber/20 rounded-xl p-4 mb-6">
          <p className="text-xs text-amber-300/80 text-center leading-relaxed">
            ⚠️ <strong className="text-amber-300">DISCLAIMER:</strong> CryptoRisk is for informational purposes only. 
            Risk scores are algorithmic estimates based on publicly available data and do <strong>NOT</strong> constitute financial advice. 
            Cryptocurrency investments are highly speculative and volatile. Never invest more than you can afford to lose. 
            Always conduct your own research and consult a qualified financial advisor before making investment decisions.
          </p>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <p>© {new Date().getFullYear()} CryptoRisk. Data from CoinGecko & Dexscreener.</p>
          <p>Risk scores are estimates only. Past performance does not indicate future results.</p>
        </div>
      </div>
    </footer>
  );
}
