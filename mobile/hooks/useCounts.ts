import { useState, useEffect, useCallback } from "react";
import { type SmartCounts, getSmartCounts } from "@/lib/db";

export function useCounts() {
  const [counts, setCounts] = useState<SmartCounts>({
    today: 0,
    scheduled: 0,
    all: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const result = await getSmartCounts();
    setCounts(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { counts, loading, refresh };
}
