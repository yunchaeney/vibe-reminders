"use client";

import { SmartListCard } from "./SmartListCard";
import { SMART_LISTS, type SmartListType } from "@/lib/constants";
import type { SmartListCounts } from "@/hooks/useCounts";

interface SmartListGridProps {
  counts: SmartListCounts;
  activeView: { type: "smart"; smart: SmartListType } | { type: "list"; listId: string };
  onSelect: (smart: SmartListType) => void;
}

export function SmartListGrid({ counts, activeView, onSelect }: SmartListGridProps) {
  const items: { key: SmartListType; count: number }[] = [
    { key: "today", count: counts.today },
    { key: "scheduled", count: counts.scheduled },
    { key: "all", count: counts.all },
    { key: "completed", count: counts.completed },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 p-3">
      {items.map(({ key, count }) => (
        <SmartListCard
          key={key}
          name={SMART_LISTS[key].name}
          icon={SMART_LISTS[key].icon}
          color={SMART_LISTS[key].color}
          count={count}
          isActive={activeView.type === "smart" && activeView.smart === key}
          onClick={() => onSelect(key)}
        />
      ))}
    </div>
  );
}
