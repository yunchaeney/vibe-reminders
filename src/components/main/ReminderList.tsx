"use client";

import { useMemo } from "react";
import { ReminderRow } from "./ReminderRow";
import type { Reminder } from "@/hooks/useReminders";

interface ReminderListProps {
  reminders: Reminder[];
  listColor: string;
  selectedId: string | null;
  groupByDate?: boolean;
  onSelect: (id: string) => void;
  onToggleComplete: (id: string, currentState: number) => void;
}

function formatDateLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "오늘";
  if (date.toDateString() === yesterday.toDateString()) return "어제";

  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const currentYear = today.getFullYear();

  if (year === currentYear) return `${month}월 ${day}일`;
  return `${year}년 ${month}월 ${day}일`;
}

export function ReminderList({ reminders, listColor, selectedId, groupByDate, onSelect, onToggleComplete }: ReminderListProps) {
  const grouped = useMemo(() => {
    if (!groupByDate) return null;

    const groups: { label: string; items: Reminder[] }[] = [];
    const map = new Map<string, Reminder[]>();

    for (const r of reminders) {
      const dateKey = r.completed_at ? r.completed_at.split("T")[0].split(" ")[0] : "날짜 없음";
      if (!map.has(dateKey)) map.set(dateKey, []);
      map.get(dateKey)!.push(r);
    }

    for (const [key, items] of map) {
      groups.push({
        label: key === "날짜 없음" ? key : formatDateLabel(key),
        items,
      });
    }

    return groups;
  }, [reminders, groupByDate]);

  if (reminders.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
        리마인더 없음
      </div>
    );
  }

  if (grouped) {
    return (
      <div className="flex-1 overflow-y-auto">
        {grouped.map((group) => (
          <div key={group.label}>
            <div className="px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50 sticky top-0">
              {group.label}
            </div>
            {group.items.map((reminder) => (
              <ReminderRow
                key={reminder.id}
                reminder={reminder}
                listColor={listColor}
                isSelected={selectedId === reminder.id}
                onSelect={() => onSelect(reminder.id)}
                onToggleComplete={() => onToggleComplete(reminder.id, reminder.is_completed)}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {reminders.map((reminder) => (
        <ReminderRow
          key={reminder.id}
          reminder={reminder}
          listColor={listColor}
          isSelected={selectedId === reminder.id}
          onSelect={() => onSelect(reminder.id)}
          onToggleComplete={() => onToggleComplete(reminder.id, reminder.is_completed)}
        />
      ))}
    </div>
  );
}
