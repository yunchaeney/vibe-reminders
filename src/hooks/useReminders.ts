"use client";

import { useState, useEffect, useCallback } from "react";
import type { SmartListType } from "@/lib/constants";

export interface Reminder {
  id: string;
  list_id: string;
  title: string;
  notes: string | null;
  is_completed: number;
  completed_at: string | null;
  due_date: string | null;
  due_time: string | null;
  is_flagged: number;
  priority: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface FetchParams {
  listId?: string;
  smart?: SmartListType;
}

export function useReminders(params: FetchParams) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReminders = useCallback(async () => {
    try {
      const searchParams = new URLSearchParams();
      if (params.smart) searchParams.set("smart", params.smart);
      else if (params.listId) searchParams.set("list_id", params.listId);
      else return;

      const res = await fetch(`/api/reminders?${searchParams}`);
      if (!res.ok) throw new Error("리마인더 조회 실패");
      const data = await res.json();
      setReminders(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 에러");
    } finally {
      setLoading(false);
    }
  }, [params.listId, params.smart]);

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  const createReminder = async (listId: string, title: string) => {
    const res = await fetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ list_id: listId, title }),
    });
    if (!res.ok) throw new Error("리마인더 생성 실패");
    await fetchReminders();
  };

  const updateReminder = async (id: string, data: Partial<Omit<Reminder, "id">>) => {
    const res = await fetch(`/api/reminders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("리마인더 수정 실패");
    await fetchReminders();
  };

  const deleteReminder = async (id: string) => {
    const res = await fetch(`/api/reminders/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("리마인더 삭제 실패");
    await fetchReminders();
  };

  return { reminders, loading, error, fetchReminders, createReminder, updateReminder, deleteReminder };
}
