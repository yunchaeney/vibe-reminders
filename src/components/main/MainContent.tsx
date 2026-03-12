"use client";

import { ContentHeader } from "./ContentHeader";
import { ReminderList } from "./ReminderList";
import { AddReminderRow } from "./AddReminderRow";
import type { Reminder } from "@/hooks/useReminders";

interface MainContentProps {
  title: string;
  color: string;
  reminders: Reminder[];
  selectedReminderId: string | null;
  currentListId: string | null;
  groupByDate?: boolean;
  onSelectReminder: (id: string) => void;
  onToggleComplete: (id: string, currentState: number) => void;
  onAddReminder: (title: string) => void;
}

export function MainContent({
  title,
  color,
  reminders,
  selectedReminderId,
  currentListId,
  groupByDate,
  onSelectReminder,
  onToggleComplete,
  onAddReminder,
}: MainContentProps) {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-white">
      <ContentHeader title={title} color={color} count={reminders.length} />
      <ReminderList
        reminders={reminders}
        listColor={color}
        selectedId={selectedReminderId}
        groupByDate={groupByDate}
        onSelect={onSelectReminder}
        onToggleComplete={onToggleComplete}
      />
      {currentListId && (
        <AddReminderRow onAdd={onAddReminder} listColor={color} />
      )}
    </div>
  );
}
