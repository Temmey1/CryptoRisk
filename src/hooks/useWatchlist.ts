import { useState, useEffect, useCallback } from "react";

interface WatchlistItem {
  coinId: string; coinName: string; symbol: string; image: string; addedAt: string;
}

export function useWatchlist() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [ids, setIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/api/watchlist")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setItems(d.data);
          setIds(new Set(d.data.map((i: WatchlistItem) => i.coinId)));
        }
      });
  }, []);

  const add = useCallback(async (coinId: string, coinName: string, symbol: string, image: string) => {
    const res = await fetch("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coinId, coinName, symbol, image }),
    });
    const data = await res.json();
    if (data.success) {
      setItems((prev) => [...prev, { coinId, coinName, symbol, image, addedAt: new Date().toISOString() }]);
      setIds((prev) => new Set(Array.from(prev).concat([coinId])));
    }
    return data.success;
  }, []);

  const remove = useCallback(async (coinId: string) => {
    await fetch(`/api/watchlist?coinId=${coinId}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.coinId !== coinId));
    setIds((prev) => { const n = new Set(prev); n.delete(coinId); return n; });
  }, []);

  const toggle = useCallback(
    (coinId: string, coinName: string, symbol: string, image: string) => {
      if (ids.has(coinId)) return remove(coinId);
      return add(coinId, coinName, symbol, image);
    },
    [ids, add, remove]
  );

  return { items, ids, add, remove, toggle, isWatching: (id: string) => ids.has(id) };
}
