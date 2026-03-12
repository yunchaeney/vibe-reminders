"use client";

import type { List } from "@/hooks/useLists";

interface ListItemProps {
  list: List;
  isActive: boolean;
  onClick: () => void;
  onEdit: () => void;
}

export function ListItem({ list, isActive, onClick, onEdit }: ListItemProps) {
  return (
    <div className="group">
      <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-150
          ${isActive ? "bg-blue-500 text-white" : "hover:bg-gray-200/60 text-gray-900"}`}
      >
        <span
          className="w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0"
          style={{ backgroundColor: list.color }}
        >
          <span className="text-white text-[10px]">{list.icon}</span>
        </span>
        <span className="flex-1 text-left text-sm font-normal truncate">{list.name}</span>
        <span className={`text-sm ${isActive ? "text-white/80" : "text-gray-400"}`}>
          {list.reminder_count > 0 ? list.reminder_count : ""}
        </span>
        <span
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className={`opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity cursor-pointer
            ${isActive ? "text-white/80 hover:text-white" : "text-gray-400 hover:text-gray-600"}`}
        >
          ⋯
        </span>
      </button>
    </div>
  );
}
