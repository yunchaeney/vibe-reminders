import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import type { List } from "@/lib/db";

interface ListItemProps {
  list: List;
  count: number;
  onLongPress?: () => void;
}

export function ListItem({ list, count, onLongPress }: ListItemProps) {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.push(`/list/${list.id}` as any)}
      onLongPress={onLongPress}
      className="flex-row items-center px-4 py-3 bg-white"
    >
      <View
        className="w-8 h-8 rounded-full items-center justify-center mr-3"
        style={{ backgroundColor: list.color }}
      >
        <Text className="text-sm">{list.icon}</Text>
      </View>
      <Text className="flex-1 text-base">{list.name}</Text>
      <Text className="text-base text-gray-400 mr-1">{count || ""}</Text>
      <Text className="text-gray-300 text-sm">›</Text>
    </Pressable>
  );
}
