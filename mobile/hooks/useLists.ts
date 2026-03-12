import { useState, useEffect, useCallback } from "react";
import {
  type List,
  getAllLists,
  createList,
  updateList,
  deleteList,
  getListCounts,
} from "@/lib/db";

export function useLists() {
  const [lists, setLists] = useState<List[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [fetchedLists, fetchedCounts] = await Promise.all([
      getAllLists(),
      getListCounts(),
    ]);
    setLists(fetchedLists);
    setCounts(fetchedCounts);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addList = useCallback(async (name: string, color: string, icon: string) => {
    await createList(name, color, icon);
    await refresh();
  }, [refresh]);

  const editList = useCallback(async (id: string, data: Partial<Pick<List, "name" | "color" | "icon">>) => {
    await updateList(id, data);
    await refresh();
  }, [refresh]);

  const removeList = useCallback(async (id: string) => {
    await deleteList(id);
    await refresh();
  }, [refresh]);

  return { lists, counts, loading, refresh, addList, editList, removeList };
}
