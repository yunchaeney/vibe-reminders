"use client";

import { CheckCircle } from "./CheckCircle";
import { PRIORITY_LABELS, type Priority } from "@/lib/constants";
import type { Reminder } from "@/hooks/useReminders";

interface ReminderRowProps {
  reminder: Reminder;
  listColor: string;
  isSelected: boolean;
  onSelect: () => void;
  onToggleComplete: () => void;
}

export function ReminderRow({ reminder, listColor, isSelected, onSelect, onToggleComplete }: ReminderRowProps) {
  const priorityLabel = PRIORITY_LABELS[reminder.priority as Priority];

  return (
    <div
      onClick={onSelect}
      className={`flex items-start gap-3 px-4 py-2.5 cursor-pointer transition-colors duration-150 border-b border-gray-100
        ${isSelected ? "bg-blue-50" : "hover:bg-gray-50"}`}
    >
      <div className="pt-0.5">
        <CheckCircle
          color={listColor}
          isCompleted={!!reminder.is_completed}
          onToggle={onToggleComplete}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm ${reminder.is_completed ? "line-through text-gray-400" : "text-gray-900"}`}>
          {reminder.title}
        </p>
        {reminder.notes && (
          <p className="text-xs text-gray-400 truncate mt-0.5">{reminder.notes}</p>
        )}
        <div className="flex items-center gap-2 mt-0.5">
          {reminder.due_date && (
            <span className="text-xs text-gray-400">{reminder.due_date}</span>
          )}
          {reminder.priority > 0 && (
            <span className="text-xs text-orange-500">{"!".repeat(reminder.priority)} {priorityLabel}</span>
          )}
        </div>
      </div>
      {!!reminder.is_flagged && (
        <span className="text-orange-500 text-sm">🚩</span>
      )}
    </div>
  );
}
