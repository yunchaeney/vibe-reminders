import { Pressable, View } from "react-native";

interface CheckCircleProps {
  checked: boolean;
  color?: string;
  onToggle: () => void;
}

export function CheckCircle({ checked, color = "#007AFF", onToggle }: CheckCircleProps) {
  return (
    <Pressable onPress={onToggle} className="mr-3" hitSlop={8}>
      <View
        className="w-6 h-6 rounded-full border-2 items-center justify-center"
        style={{
          borderColor: checked ? color : "#C7C7CC",
          backgroundColor: checked ? color : "transparent",
        }}
      >
        {checked && (
          <View className="w-2.5 h-1.5 border-l-2 border-b-2 border-white -mt-0.5 rotate-[-45deg]" />
        )}
      </View>
    </Pressable>
  );
}
