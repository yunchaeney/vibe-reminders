import { useState, useCallback } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { SmartListGrid } from "@/components/SmartListGrid";
import { ListItem } from "@/components/ListItem";
import { ListEditModal } from "@/components/ListEditModal";
import { useLists } from "@/hooks/useLists";
import { useCounts } from "@/hooks/useCounts";
import { DEFAULT_LIST_ID, type List } from "@/lib/db";

export default function HomeScreen() {
  const router = useRouter();
  const { lists, counts: listCounts, refresh: refreshLists, addList, editList, removeList } = useLists();
  const { counts: smartCounts, refresh: refreshCounts } = useCounts();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingList, setEditingList] = useState<List | null>(null);

  // 화면 포커스 시 새로고침
  useFocusEffect(
    useCallback(() => {
      refreshLists();
      refreshCounts();
    }, [refreshLists, refreshCounts])
  );

  const handleSaveList = async (name: string, color: string, icon: string) => {
    if (editingList) {
      await editList(editingList.id, { name, color, icon });
    } else {
      await addList(name, color, icon);
    }
    setEditingList(null);
    refreshCounts();
  };

  const handleDeleteList = async () => {
    if (editingList) {
      await removeList(editingList.id);
      setEditingList(null);
      setModalVisible(false);
      refreshCounts();
    }
  };

  const openEditModal = (list: List) => {
    setEditingList(list);
    setModalVisible(true);
  };

  const openCreateModal = () => {
    setEditingList(null);
    setModalVisible(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <ScrollView className="flex-1">
        {/* 스마트 리스트 그리드 */}
        <SmartListGrid counts={smartCounts} />

        {/* 나의 리스트 */}
        <View className="px-4 mb-2">
          <Text className="text-xl font-bold">나의 리스트</Text>
        </View>

        <View className="mx-4 bg-white rounded-xl overflow-hidden mb-4">
          {lists.map((list, index) => (
            <View key={list.id}>
              {index > 0 && <View className="h-px bg-gray-100 ml-14" />}
              <ListItem
                list={list}
                count={listCounts[list.id] || 0}
                onLongPress={() => openEditModal(list)}
              />
            </View>
          ))}
          {lists.length === 0 && (
            <View className="px-4 py-8 items-center">
              <Text className="text-gray-400">리스트가 없습니다</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* 하단 툴바 */}
      <View className="flex-row justify-between items-center px-4 py-3 bg-gray-100">
        <Pressable
          onPress={() => {
            if (lists.length > 0) {
              router.push(`/list/${lists[0].id}?addNew=1` as any);
            }
          }}
          className="flex-row items-center"
        >
          <View className="w-6 h-6 rounded-full bg-blue-500 items-center justify-center mr-2">
            <Text className="text-white text-xs font-bold">+</Text>
          </View>
          <Text className="text-blue-500 font-semibold">새로운 리마인더</Text>
        </Pressable>

        <Pressable onPress={openCreateModal}>
          <Text className="text-blue-500 text-sm">리스트 추가</Text>
        </Pressable>
      </View>

      {/* 리스트 편집 모달 */}
      <ListEditModal
        visible={modalVisible}
        list={editingList}
        onSave={handleSaveList}
        onDelete={editingList && editingList.id !== DEFAULT_LIST_ID ? handleDeleteList : undefined}
        onClose={() => {
          setModalVisible(false);
          setEditingList(null);
        }}
      />
    </SafeAreaView>
  );
}
