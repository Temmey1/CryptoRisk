import { useState, useEffect, useCallback } from "react";
import { EnrichedCoin, CoinFilters } from "@/types";

interface UseCoinsReturn {
  coins: EnrichedCoin[];
  loading: boolean;
  error: string | null;
  total: number;
  hasMore: boolean;
  refetch: () => void;
  loadMore: () => void;
}

export function useCoins(filters: CoinFilters): UseCoinsReturn {
  const [coins, setCoins] = useState<EnrichedCoin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const fetchCoins = useCallback(async (append = false) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.riskLevel) params.set("riskLevel", filters.riskLevel);
      if (filters.search) params.set("search", filters.search);
      if (filters.sort) params.set("sort", filters.sort);
      params.set("page", String(filters.page || 1));
      params.set("pageSize", String(filters.pageSize || 20));

      const res = await fetch(`/api/coins?${params}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      setCoins((prev) => append ? [...prev, ...data.data] : data.data);
      setTotal(data.total);
      setHasMore(data.hasMore);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchCoins(); }, [fetchCoins]);

  const loadMore = useCallback(() => fetchCoins(true), [fetchCoins]);

  return { coins, loading, error, total, hasMore, refetch: () => fetchCoins(), loadMore };
}
