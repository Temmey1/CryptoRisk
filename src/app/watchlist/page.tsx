"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark, Trash2, ExternalLink, PlusCircle } from "lucide-react";
import { timeAgo } from "@/lib/utils/format";

interface WatchlistItem {
  _id: string;
  coinId: string;
  coinName: string;
  symbol: string;
  image: string;
  notes?: string;
  addedAt: string;
}

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<string | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    fetch("/api/watchlist")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success) setItems(d.data);
        else if (d?.error === "Unauthorized") setUnauthorized(true);
      })
      .finally(() => setLoading(false));
  }, []);

  async function remove(coinId: string) {
    setRemoving(coinId);
    await fetch(`/api/watchlist?coinId=${coinId}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.coinId !== coinId));
    setRemoving(null);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-100 mb-1">Watchlist</h1>
          <p className="text-slate-500 text-sm">{items.length} coin{items.length !== 1 ? "s" : ""} saved</p>
        </div>
        <Link href="/dashboard"
          className="flex items-center gap-2 text-sm text-accent-cyan hover:underline">
          <PlusCircle className="w-4 h-4" /> Add Coins
        </Link>
      </div>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-bg-card border border-bg-border rounded-xl p-5 skeleton h-24" />
          ))}
        </div>
      )}

      {!loading && unauthorized && (
        <div className="text-center py-20">
          <Bookmark className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <h3 className="font-display font-semibold text-slate-400 mb-2">Sign in to view your watchlist</h3>
          <p className="text-sm text-slate-600 mb-6">Your watchlist is saved to your account.</p>
          <Link href="/login"
            className="inline-flex items-center gap-2 bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan font-medium text-sm px-6 py-2.5 rounded-xl hover:bg-accent-cyan/20 transition-colors">
            Sign in
          </Link>
        </div>
      )}

      {!loading && !unauthorized && items.length === 0 && (
        <div className="text-center py-20">
          <Bookmark className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <h3 className="font-display font-semibold text-slate-400 mb-2">Your watchlist is empty</h3>
          <p className="text-sm text-slate-600 mb-6">Add coins from the dashboard to track them here.</p>
          <Link href="/dashboard"
            className="inline-flex items-center gap-2 bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan font-medium text-sm px-6 py-2.5 rounded-xl hover:bg-accent-cyan/20 transition-colors">
            <PlusCircle className="w-4 h-4" /> Browse Markets
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((item) => (
          <div key={item._id} className="bg-bg-card border border-bg-border rounded-xl p-4 flex items-center gap-4 hover:border-slate-700 transition-colors">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-bg-elevated flex-shrink-0">
              {item.image
                ? <Image src={item.image} alt={item.coinName} width={40} height={40} className="object-cover" />
                : <div className="w-10 h-10 bg-bg-elevated rounded-full flex items-center justify-center text-xs text-slate-500 font-mono">{item.symbol.slice(0, 2).toUpperCase()}</div>
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-slate-200 truncate">{item.coinName}</p>
              <p className="text-xs text-slate-500 font-mono uppercase">{item.symbol}</p>
              <p className="text-xs text-slate-600 mt-0.5">Added {timeAgo(item.addedAt)}</p>
            </div>
            <div className="flex items-center gap-2">
              <Link href={`/coin/${item.coinId}`}
                className="p-2 rounded-lg text-slate-500 hover:text-accent-cyan hover:bg-accent-cyan/5 transition-colors">
                <ExternalLink className="w-4 h-4" />
              </Link>
              <button
                onClick={() => remove(item.coinId)}
                disabled={removing === item.coinId}
                className="p-2 rounded-lg text-slate-500 hover:text-accent-red hover:bg-red-500/5 transition-colors disabled:opacity-50">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {items.length > 0 && (
        <div className="mt-8 bg-bg-card border border-bg-border rounded-xl p-4 text-center">
          <p className="text-xs text-slate-600">
            Watchlist is saved to your account.
          </p>
        </div>
      )}
    </div>
  );
}
