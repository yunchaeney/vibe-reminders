import { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable, Modal, ScrollView } from "react-native";
import { LIST_COLORS, LIST_ICONS } from "@/lib/constants";
import type { List } from "@/lib/db";

interface ListEditModalProps {
  visible: boolean;
  list?: List | null;
  onSave: (name: string, color: string, icon: string) => void;
  onDelete?: () => void;
  onClose: () => void;
}

export function ListEditModal({ visible, list, onSave, onDelete, onClose }: ListEditModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>("#007AFF");
  const [icon, setIcon] = useState("📋");

  useEffect(() => {
    if (list) {
      setName(list.name);
      setColor(list.color);
      setIcon(list.icon);
    } else {
      setName("");
      setColor("#007AFF");
      setIcon("📋");
    }
  }, [list, visible]);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave(name.trim(), color, icon);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View className="flex-1 bg-gray-100">
        {/* 헤더 */}
        <View className="flex-row items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
          <Pressable onPress={onClose}>
            <Text className="text-blue-500 text-base">취소</Text>
          </Pressable>
          <Text className="text-base font-semibold">
            {list ? "리스트 편집" : "새로운 리스트"}
          </Text>
          <Pressable onPress={handleSave}>
            <Text className={`text-base font-semibold ${name.trim() ? "text-blue-500" : "text-gray-300"}`}>
              완료
            </Text>
          </Pressable>
        </View>

        <ScrollView className="flex-1 p-4">
          {/* 미리보기 */}
          <View className="items-center mb-6 mt-4">
            <View
              className="w-20 h-20 rounded-full items-center justify-center mb-2"
              style={{ backgroundColor: color }}
            >
              <Text className="text-3xl">{icon}</Text>
            </View>
          </View>

          {/* 이름 입력 */}
          <View className="bg-white rounded-xl px-4 py-3 mb-4">
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="리스트 이름"
              className="text-base text-center"
              autoFocus
            />
          </View>

          {/* 색상 팔레트 */}
          <View className="bg-white rounded-xl p-4 mb-4">
            <View className="flex-row flex-wrap justify-center gap-3">
              {LIST_COLORS.map((c) => (
                <Pressable
                  key={c.value}
                  onPress={() => setColor(c.value)}
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{
                    backgroundColor: c.value,
                    borderWidth: color === c.value ? 3 : 0,
                    borderColor: "#fff",
                    shadowColor: color === c.value ? c.value : "transparent",
                    shadowOpacity: 0.5,
                    shadowRadius: 4,
                    elevation: color === c.value ? 4 : 0,
                  }}
                />
              ))}
            </View>
          </View>

          {/* 아이콘 팔레트 */}
          <View className="bg-white rounded-xl p-4 mb-4">
            <View className="flex-row flex-wrap justify-center gap-2">
              {LIST_ICONS.map((ic) => (
                <Pressable
                  key={ic}
                  onPress={() => setIcon(ic)}
                  className="w-11 h-11 rounded-lg items-center justify-center"
                  style={{
                    backgroundColor: icon === ic ? color + "20" : "transparent",
                    borderWidth: icon === ic ? 1 : 0,
                    borderColor: color,
                  }}
                >
                  <Text className="text-xl">{ic}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* 삭제 버튼 */}
          {list && onDelete && (
            <Pressable
              onPress={onDelete}
              className="bg-white rounded-xl px-4 py-3 items-center"
            >
              <Text className="text-red-500 text-base">리스트 삭제</Text>
            </Pressable>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}
