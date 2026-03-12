"use client";

import { useState, useEffect, useCallback } from "react";
import { PRIORITY_LABELS, type Priority } from "@/lib/constants";
import type { Reminder } from "@/hooks/useReminders";

interface ReminderDetailProps {
  reminder: Reminder | null;
  onUpdate: (id: string, data: Partial<Reminder>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function ReminderDetail({ reminder, onUpdate, onDelete, onClose }: ReminderDetailProps) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [priority, setPriority] = useState<Priority>(0);

  useEffect(() => {
    if (reminder) {
      setTitle(reminder.title);
      setNotes(reminder.notes || "");
      setDueDate(reminder.due_date || "");
      setDueTime(reminder.due_time || "");
      setPriority(reminder.priority as Priority);
    }
  }, [reminder]);

  const saveField = useCallback(
    (field: string, value: any) => {
      if (!reminder) return;
      onUpdate(reminder.id, { [field]: value === "" ? null : value });
    },
    [reminder, onUpdate]
  );

  if (!reminder) return null;

  const handleSaveAll = () => {
    onUpdate(reminder.id, {
      title: title.trim() || reminder.title,
      notes: notes || null,
      due_date: dueDate || null,
      due_time: dueTime || null,
      priority,
    });
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={onClose} />

      <div className="fixed right-0 top-0 h-full w-full sm:w-[360px] lg:relative lg:w-[300px] bg-white border-l border-gray-200 z-50 flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <button onClick={onClose} className="text-blue-500 text-sm lg:hidden">
            뒤로
          </button>
          <h2 className="text-sm font-semibold">상세 정보</h2>
          <button onClick={handleSaveAll} className="text-blue-500 text-sm font-medium">
            완료
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => saveField("title", title.trim() || reminder.title)}
            className="w-full text-base font-medium bg-gray-100 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="제목"
          />

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => saveField("notes", notes)}
            rows={3}
            className="w-full text-sm bg-gray-100 rounded-lg px-3 py-2 outline-none resize-none focus:ring-2 focus:ring-blue-500"
            placeholder="메모"
          />

          <div className="bg-gray-100 rounded-lg px-3 py-2">
            <label className="text-xs text-gray-500 block mb-1">날짜</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                saveField("due_date", e.target.value);
              }}
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>

          <div className="bg-gray-100 rounded-lg px-3 py-2">
            <label className="text-xs text-gray-500 block mb-1">시간</label>
            <input
              type="time"
              value={dueTime}
              onChange={(e) => {
                setDueTime(e.target.value);
                saveField("due_time", e.target.value);
              }}
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>

          <div className="bg-gray-100 rounded-lg px-3 py-2">
            <label className="text-xs text-gray-500 block mb-1">우선순위</label>
            <select
              value={priority}
              onChange={(e) => {
                const val = Number(e.target.value) as Priority;
                setPriority(val);
                saveField("priority", val);
              }}
              className="w-full text-sm bg-transparent outline-none"
            >
              {([0, 1, 2, 3] as Priority[]).map((p) => (
                <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
              ))}
            </select>
          </div>

        </div>

        <div className="p-4 border-t border-gray-100">
          <button
            onClick={() => onDelete(reminder.id)}
            className="w-full text-red-500 text-sm py-2 hover:bg-red-50 rounded-lg transition-colors"
          >
            리마인더 삭제
          </button>
        </div>
      </div>
    </>
  );
}
