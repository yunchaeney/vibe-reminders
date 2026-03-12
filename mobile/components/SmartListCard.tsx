import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";

interface SmartListCardProps {
  type: string;
  name: string;
  icon: string;
  color: string;
  count: number;
}

export function SmartListCard({ type, name, icon, color, count }: SmartListCardProps) {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.push(`/list/${type}` as any)}
      className="flex-1 bg-white rounded-xl p-3 m-1 min-w-[45%]"
      style={{ shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}
    >
      <View className="flex-row justify-between items-start mb-2">
        <View
          className="w-8 h-8 rounded-full items-center justify-center"
          style={{ backgroundColor: color }}
        >
          <Text className="text-base">{icon}</Text>
        </View>
        <Text className="text-2xl font-bold" style={{ color }}>
          {count}
        </Text>
      </View>
      <Text className="text-sm font-semibold text-gray-500">{name}</Text>
    </Pressable>
  );
}
