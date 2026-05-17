import { CoinTag } from "@/types";

const TAG_STYLES: Record<string, string> = {
  "New": "bg-purple-500/10 text-purple-400 border-purple-500/30",
  "High Volume": "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
  "Low Liquidity": "bg-red-500/10 text-red-400 border-red-500/30",
  "Volatile": "bg-orange-500/10 text-orange-400 border-orange-500/30",
  "Stable": "bg-green-500/10 text-green-400 border-green-500/30",
  "Trending": "bg-pink-500/10 text-pink-400 border-pink-500/30",
  "Potential Risk": "bg-red-500/10 text-red-400 border-red-500/30",
  "Strong Community": "bg-blue-500/10 text-blue-400 border-blue-500/30",
  "Dev Active": "bg-teal-500/10 text-teal-400 border-teal-500/30",
  "Large Cap": "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  "Micro Cap": "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  "High Risk": "bg-red-600/10 text-red-400 border-red-600/30",
};

export function TagBadge({ tag }: { tag: CoinTag }) {
  const style = TAG_STYLES[tag] || "bg-slate-500/10 text-slate-400 border-slate-500/30";
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${style}`}>
      {tag}
    </span>
  );
}
