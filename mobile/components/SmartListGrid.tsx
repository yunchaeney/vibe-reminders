import { View } from "react-native";
import { SmartListCard } from "./SmartListCard";
import { SMART_LISTS, type SmartListType } from "@/lib/constants";
import type { SmartCounts } from "@/lib/db";

interface SmartListGridProps {
  counts: SmartCounts;
}

export function SmartListGrid({ counts }: SmartListGridProps) {
  const types: SmartListType[] = ["today", "scheduled", "all", "completed"];

  return (
    <View className="flex-row flex-wrap px-3 mb-4">
      {types.map((type) => (
        <SmartListCard
          key={type}
          type={type}
          name={SMART_LISTS[type].name}
          icon={SMART_LISTS[type].icon}
          color={SMART_LISTS[type].color}
          count={counts[type]}
        />
      ))}
    </View>
  );
}
