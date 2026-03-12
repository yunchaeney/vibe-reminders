"use client";

import { ReminderRow } from "./ReminderRow";
import type { Reminder } from "@/hooks/useReminders";

interface ReminderListProps {
  reminders: Reminder[];
  listColor: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleComplete: (id: string, currentState: number) => void;
}

export function ReminderList({ reminders, listColor, selectedId, onSelect, onToggleComplete }: ReminderListProps) {
  if (reminders.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
        리마인더 없음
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
