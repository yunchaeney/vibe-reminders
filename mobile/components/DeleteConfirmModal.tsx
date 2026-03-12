import { View, Text, Pressable, Modal } from "react-native";

interface DeleteConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmModal({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
}: DeleteConfirmModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 justify-center items-center bg-black/40 px-10">
        <View className="bg-white rounded-2xl w-full overflow-hidden">
          <View className="p-5 items-center">
            <Text className="text-lg font-semibold mb-1">{title}</Text>
            <Text className="text-sm text-gray-500 text-center">{message}</Text>
          </View>
          <View className="border-t border-gray-200">
            <View className="flex-row">
              <Pressable
                onPress={onCancel}
                className="flex-1 py-3 items-center border-r border-gray-200"
              >
                <Text className="text-blue-500 text-base">취소</Text>
              </Pressable>
              <Pressable
                onPress={onConfirm}
                className="flex-1 py-3 items-center"
              >
                <Text className="text-red-500 text-base font-semibold">삭제</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
