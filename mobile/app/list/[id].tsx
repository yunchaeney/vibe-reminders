import { useState, useCallback } from "react";
import { View, Text, FlatList, SectionList, Pressable } from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ReminderRow } from "@/components/ReminderRow";
import { SwipeableRow } from "@/components/SwipeableRow";
import { AddReminderInput } from "@/components/AddReminderInput";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { useReminders } from "@/hooks/useReminders";
import { SMART_LISTS, type SmartListType } from "@/lib/constants";
import { getAllLists, type List, type Reminder } from "@/lib/db";

export default function ListScreen() {
  const { id, addNew } = useLocalSearchParams<{ id: string; addNew?: string }>();
  const router = useRouter();

  const isSmartList = id in SMART_LISTS;
  const smartType = isSmartList ? (id as SmartListType) : undefined;

  const [list, setList] = useState<List | null>(null);
  const { reminders, loading, refresh, addReminder, removeReminder, toggle } = useReminders({
    listId: isSmartList ? undefined : id,
    smartType,
  });

  const [deleteTarget, setDeleteTarget] = useState<Reminder | null>(null);
  const [autoFocusAdd, setAutoFocusAdd] = useState(!!addNew);

  // 리스트 정보 로드
  useFocusEffect(
    useCallback(() => {
      if (!isSmartList && id) {
        getAllLists().then((lists) => {
          const found = lists.find((l) => l.id === id);
          setList(found || null);
        });
      }
      refresh();
    }, [id, isSmartList, refresh])
  );

  const headerName = isSmartList
    ? SMART_LISTS[smartType!].name
    : list?.name || "";
  const headerColor = isSmartList
    ? SMART_LISTS[smartType!].color
    : list?.color || "#007AFF";

  // 완료됨 스마트 리스트: 날짜별 그룹핑
  const groupByDate = (items: Reminder[]) => {
    const groups: { title: string; data: Reminder[] }[] = [];
    const map = new Map<string, Reminder[]>();
    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

    for (const item of items) {
      const dateStr = item.completed_at?.split(" ")[0] || item.completed_at?.split("T")[0] || "날짜 없음";
      let label = dateStr;
      if (dateStr === today) label = "오늘";
      else if (dateStr === yesterday) label = "어제";
      else {
        // "M월 D일" 형식으로 변환
        const [y, m, d] = dateStr.split("-").map(Number);
        if (y && m && d) label = `${m}월 ${d}일`;
      }

      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(item);
    }

    for (const [title, data] of map) {
      groups.push({ title, data });
    }
    return groups;
  };

  const handleDelete = async () => {
    if (deleteTarget) {
      await removeReminder(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  const renderItem = ({ item }: { item: Reminder }) => (
    <SwipeableRow
      onDelete={() => setDeleteTarget(item)}
      onToggle={() => toggle(item.id)}
      isCompleted={!!item.is_completed}
    >
      <ReminderRow
        reminder={item}
        color={headerColor}
        onToggle={() => toggle(item.id)}
      />
    </SwipeableRow>
  );

  const isCompletedList = smartType === "completed";

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      {/* 헤더 */}
      <View className="px-4 pt-2 pb-3">
        <Pressable onPress={() => router.back()} className="mb-2">
          <Text className="text-blue-500 text-base">‹ 뒤로</Text>
        </Pressable>
        <View className="flex-row items-center justify-between">
          <Text className="text-3xl font-bold" style={{ color: headerColor }}>
            {headerName}
          </Text>
          {!isSmartList && (
            <Text className="text-lg text-gray-400">
              {reminders.filter((r) => !r.is_completed).length}
            </Text>
          )}
        </View>
      </View>

      {/* 리마인더 목록 */}
      {isCompletedList ? (
        <SectionList
          sections={groupByDate(reminders)}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={({ section: { title } }) => (
            <View className="px-4 py-2 bg-gray-100">
              <Text className="text-sm font-semibold text-gray-500">{title}</Text>
            </View>
          )}
          ItemSeparatorComponent={() => <View className="h-px bg-gray-100 ml-14" />}
          ListEmptyComponent={
            <View className="items-center py-12">
              <Text className="text-gray-400">완료된 리마인더가 없습니다</Text>
            </View>
          }
          className="mx-4 rounded-xl overflow-hidden"
          stickySectionHeadersEnabled={false}
        />
      ) : (
        <View className="mx-4 bg-white rounded-xl overflow-hidden flex-1">
          <FlatList
            data={reminders}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            ItemSeparatorComponent={() => <View className="h-px bg-gray-100 ml-14" />}
            ListEmptyComponent={
              <View className="items-center py-12">
                <Text className="text-gray-400">리마인더가 없습니다</Text>
              </View>
            }
            ListFooterComponent={
              !isSmartList ? (
                <View className="border-t border-gray-100">
                  <AddReminderInput onAdd={addReminder} color={headerColor} startEditing={autoFocusAdd} />
                </View>
              ) : null
            }
          />
        </View>
      )}

      {/* 삭제 확인 */}
      <DeleteConfirmModal
        visible={!!deleteTarget}
        title="리마인더 삭제"
        message={`"${deleteTarget?.title}"을(를) 삭제하시겠습니까?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </SafeAreaView>
  );
}
