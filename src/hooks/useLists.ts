"use client";

import { useState, useEffect, useCallback } from "react";

export interface List {
  id: string;
  name: string;
  color: string;
  icon: string;
  sort_order: number;
  reminder_count: number;
  created_at: string;
  updated_at: string;
}

export function useLists() {
  const [lists, setLists] = useState<List[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLists = useCallback(async () => {
    try {
      const res = await fetch("/api/lists");
      if (!res.ok) throw new Error("리스트 조회 실패");
      const data = await res.json();
      setLists(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 에러");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLists();
  }, [fetchLists]);

  const createList = async (name: string, color: string, icon: string) => {
    const res = await fetch("/api/lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color, icon }),
    });
    if (!res.ok) throw new Error("리스트 생성 실패");
    await fetchLists();
  };

  const updateList = async (id: string, data: Partial<Pick<List, "name" | "color" | "icon">>) => {
    const res = await fetch(`/api/lists/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("리스트 수정 실패");
    await fetchLists();
  };

  const deleteList = async (id: string) => {
    const res = await fetch(`/api/lists/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("리스트 삭제 실패");
    await fetchLists();
  };

  return { lists, loading, error, fetchLists, createList, updateList, deleteList };
}
