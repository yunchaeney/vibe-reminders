import { useState, useRef } from "react";
import { View, Text, TextInput, Pressable } from "react-native";

interface AddReminderInputProps {
  onAdd: (title: string) => void;
  color?: string;
  startEditing?: boolean;
}

export function AddReminderInput({ onAdd, color = "#007AFF", startEditing = false }: AddReminderInputProps) {
  const [title, setTitle] = useState("");
  const [isEditing, setIsEditing] = useState(startEditing);
  const submittedRef = useRef(false);

  const handleSubmit = () => {
    if (submittedRef.current) return;
    if (title.trim()) {
      submittedRef.current = true;
      onAdd(title.trim());
      setTitle("");
      // 다음 입력을 위해 리셋
      setTimeout(() => { submittedRef.current = false; }, 100);
    }
  };

  if (!isEditing) {
    return (
      <Pressable
        onPress={() => setIsEditing(true)}
        className="flex-row items-center px-4 py-3"
      >
        <View
          className="w-6 h-6 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: color }}
        >
          <Text className="text-white text-xs font-bold">+</Text>
        </View>
        <Text style={{ color }} className="text-base">새로운 리마인더</Text>
      </Pressable>
    );
  }

  return (
    <View className="flex-row items-center px-4 py-2">
      <View className="w-6 h-6 rounded-full border-2 border-gray-300 mr-3" />
      <TextInput
        value={title}
        onChangeText={setTitle}
        onSubmitEditing={handleSubmit}
        onBlur={() => {
          handleSubmit();
          setIsEditing(false);
        }}
        placeholder="새로운 리마인더"
        className="flex-1 text-base py-1"
        autoFocus
        returnKeyType="done"
      />
    </View>
  );
}
