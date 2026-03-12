"use client";

import { useState } from "react";

interface AddReminderRowProps {
  onAdd: (title: string) => void;
  listColor: string;
}

export function AddReminderRow({ onAdd, listColor }: AddReminderRowProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");

  const handleSubmit = () => {
    if (title.trim()) {
      onAdd(title.trim());
      setTitle("");
    }
    setIsAdding(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === "Escape") {
      setTitle("");
      setIsAdding(false);
    }
  };

  if (isAdding) {
    return (
      <div className="flex items-center gap-3 px-4 py-2.5">
        <div
          className="w-5 h-5 rounded-full border-2 flex-shrink-0"
          style={{ borderColor: listColor }}
        />
        <input
          autoFocus
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleSubmit}
          onKeyDown={handleKeyDown}
          placeholder="새로운 리마인더"
          className="flex-1 text-sm bg-transparent outline-none placeholder-gray-400"
        />
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsAdding(true)}
      className="flex items-center gap-2 px-4 py-2.5 text-sm w-full hover:bg-gray-50 transition-colors"
      style={{ color: listColor }}
    >
      <span className="text-lg leading-none">+</span>
      <span>리마인더 추가</span>
    </button>
  );
}
