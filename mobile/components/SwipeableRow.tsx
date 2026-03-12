import { View, Text, Pressable } from "react-native";
import { Swipeable } from "react-native-gesture-handler";

interface SwipeableRowProps {
  children: React.ReactNode;
  onDelete: () => void;
  onToggle: () => void;
  isCompleted?: boolean;
}

export function SwipeableRow({ children, onDelete, onToggle, isCompleted }: SwipeableRowProps) {
  const renderLeftActions = () => (
    <Pressable
      onPress={onToggle}
      className="justify-center px-5"
      style={{ backgroundColor: "#34C759" }}
    >
      <Text className="text-white text-sm font-semibold">
        {isCompleted ? "미완료" : "완료"}
      </Text>
    </Pressable>
  );

  const renderRightActions = () => (
    <Pressable
      onPress={onDelete}
      className="justify-center px-5"
      style={{ backgroundColor: "#FF3B30" }}
    >
      <Text className="text-white text-sm font-semibold">삭제</Text>
    </Pressable>
  );

  return (
    <Swipeable
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      overshootLeft={false}
      overshootRight={false}
    >
      <View className="bg-white">{children}</View>
    </Swipeable>
  );
}
