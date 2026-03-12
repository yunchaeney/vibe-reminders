import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { CheckCircle } from "./CheckCircle";
import { PRIORITY_LABELS, type Priority } from "@/lib/constants";
import type { Reminder } from "@/lib/db";

interface ReminderRowProps {
  reminder: Reminder;
  color?: string;
  onToggle: () => void;
}

export function ReminderRow({ reminder, color = "#007AFF", onToggle }: ReminderRowProps) {
  const router = useRouter();

  const priorityColor = {
    1: "#007AFF",
    2: "#FF9500",
    3: "#FF3B30",
  }[reminder.priority];

  return (
    <Pressable
      onPress={() => router.push(`/reminder/${reminder.id}` as any)}
      className="flex-row items-center px-4 py-3"
    >
      <CheckCircle
        checked={!!reminder.is_completed}
        color={color}
        onToggle={onToggle}
      />
      <View className="flex-1">
        <Text
          className={`text-base ${reminder.is_completed ? "line-through text-gray-400" : ""}`}
        >
          {reminder.title}
        </Text>
        <View className="flex-row items-center mt-0.5 gap-2">
          {reminder.due_date && (
            <Text className="text-xs text-gray-400">{reminder.due_date}</Text>
          )}
          {reminder.due_time && (
            <Text className="text-xs text-gray-400">{reminder.due_time}</Text>
          )}
          {reminder.priority > 0 && (
            <Text className="text-xs font-medium" style={{ color: priorityColor }}>
              {PRIORITY_LABELS[reminder.priority as Priority]}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}
