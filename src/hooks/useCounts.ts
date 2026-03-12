"use client";

import { useState, useEffect, useCallback } from "react";

export interface SmartListCounts {
  today: number;
  scheduled: number;
  all: number;
  completed: number;
}

export function useCounts() {
  const [counts, setCounts] = useState<SmartListCounts>({ today: 0, scheduled: 0, all: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  const fetchCounts = useCallback(async () => {
    try {
      const res = await fetch("/api/counts");
      if (!res.ok) throw new Error("카운트 조회 실패");
      const data = await res.json();
      setCounts(data);
    } catch {
      // 실패 시 기존 값 유지
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  return { counts, loading, fetchCounts };
}
