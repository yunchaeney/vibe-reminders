import { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker, { type DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { PRIORITY_LABELS, type Priority } from "@/lib/constants";
import { getReminderById, updateReminder, deleteReminder, type Reminder } from "@/lib/db";
import { scheduleNotification, cancelNotification } from "@/lib/notifications";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";

export default function ReminderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [reminder, setReminder] = useState<Reminder | null>(null);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [dueTime, setDueTime] = useState<Date | null>(null);
  const [priority, setPriority] = useState<Priority>(0);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  useEffect(() => {
    loadReminder();
  }, [id]);

  const loadReminder = async () => {
    if (!id) return;
    const r = await getReminderById(id);
    if (r) {
      setReminder(r);
      setTitle(r.title);
      setNotes(r.notes || "");
      setPriority(r.priority as Priority);

      if (r.due_date) {
        const [y, m, d] = r.due_date.split("-").map(Number);
        setDueDate(new Date(y, m - 1, d));
      }
      if (r.due_time) {
        const [h, min] = r.due_time.split(":").map(Number);
        const t = new Date();
        t.setHours(h, min, 0, 0);
        setDueTime(t);
      }
    }
  };

  const saveAndGoBack = async () => {
    if (!reminder) return;

    const dueDateStr = dueDate
      ? `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, "0")}-${String(dueDate.getDate()).padStart(2, "0")}`
      : null;
    const dueTimeStr = dueTime
      ? `${String(dueTime.getHours()).padStart(2, "0")}:${String(dueTime.getMinutes()).padStart(2, "0")}`
      : null;

    // 알림 재스케줄
    let notificationId: string | null = reminder.notification_id;
    if (notificationId) {
      await cancelNotification(notificationId);
      notificationId = null;
    }

    if (dueDateStr) {
      const nid = await scheduleNotification(
        title.trim() || reminder.title,
        "리마인더",
        dueDateStr,
        dueTimeStr
      );
      if (nid) notificationId = nid;
    }

    await updateReminder(reminder.id, {
      title: title.trim() || reminder.title,
      notes: notes || null,
      due_date: dueDateStr,
      due_time: dueTimeStr,
      priority,
      notification_id: notificationId,
    });

    router.back();
  };

  const handleDelete = async () => {
    if (!reminder) return;
    if (reminder.notification_id) {
      await cancelNotification(reminder.notification_id);
    }
    await deleteReminder(reminder.id);
    setDeleteModalVisible(false);
    router.back();
  };

  const onDateChange = (_: DateTimePickerEvent, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selectedDate) setDueDate(selectedDate);
  };

  const onTimeChange = (_: DateTimePickerEvent, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === "ios");
    if (selectedTime) setDueTime(selectedTime);
  };

  const formatDate = (date: Date) => {
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
  };

  const formatTime = (date: Date) => {
    return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  };

  if (!reminder) return null;

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      {/* 헤더 — 뒤로가기 시 자동 저장 (Apple 리마인더 방식) */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
        <Pressable onPress={saveAndGoBack}>
          <Text className="text-blue-500 text-base">‹ 뒤로</Text>
        </Pressable>
        <Text className="text-base font-semibold">상세 정보</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView className="flex-1 p-4">
        {/* 제목 */}
        <View className="bg-white rounded-xl px-4 py-3 mb-3">
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="제목"
            className="text-base"
          />
        </View>

        {/* 메모 */}
        <View className="bg-white rounded-xl px-4 py-3 mb-3">
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="메모"
            multiline
            numberOfLines={3}
            className="text-base"
            style={{ minHeight: 80, textAlignVertical: "top" }}
          />
        </View>

        {/* 날짜 */}
        <View className="bg-white rounded-xl px-4 py-3 mb-3">
          <Pressable
            onPress={() => setShowDatePicker(!showDatePicker)}
            className="flex-row items-center justify-between"
          >
            <Text className="text-base">날짜</Text>
            <Text className="text-base text-blue-500">
              {dueDate ? formatDate(dueDate) : "없음"}
            </Text>
          </Pressable>
          {dueDate && (
            <Pressable
              onPress={() => setDueDate(null)}
              className="mt-1"
            >
              <Text className="text-xs text-red-500">날짜 삭제</Text>
            </Pressable>
          )}
          {showDatePicker && (
            <DateTimePicker
              value={dueDate || new Date()}
              mode="date"
              display="inline"
              onChange={onDateChange}
            />
          )}
        </View>

        {/* 시간 */}
        <View className="bg-white rounded-xl px-4 py-3 mb-3">
          <Pressable
            onPress={() => setShowTimePicker(!showTimePicker)}
            className="flex-row items-center justify-between"
          >
            <Text className="text-base">시간</Text>
            <Text className="text-base text-blue-500">
              {dueTime ? formatTime(dueTime) : "없음"}
            </Text>
          </Pressable>
          {dueTime && (
            <Pressable
              onPress={() => setDueTime(null)}
              className="mt-1"
            >
              <Text className="text-xs text-red-500">시간 삭제</Text>
            </Pressable>
          )}
          {showTimePicker && (
            <DateTimePicker
              value={dueTime || new Date()}
              mode="time"
              display="spinner"
              onChange={onTimeChange}
            />
          )}
        </View>

        {/* 우선순위 */}
        <View className="bg-white rounded-xl px-4 py-3 mb-3">
          <Text className="text-xs text-gray-500 mb-2">우선순위</Text>
          <View className="flex-row gap-2">
            {([0, 1, 2, 3] as Priority[]).map((p) => (
              <Pressable
                key={p}
                onPress={() => setPriority(p)}
                className={`flex-1 py-2 rounded-lg items-center ${
                  priority === p ? "bg-blue-500" : "bg-gray-100"
                }`}
              >
                <Text
                  className={`text-sm ${priority === p ? "text-white font-semibold" : "text-gray-600"}`}
                >
                  {PRIORITY_LABELS[p]}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* 삭제 */}
        <Pressable
          onPress={() => setDeleteModalVisible(true)}
          className="bg-white rounded-xl px-4 py-3 items-center"
        >
          <Text className="text-red-500 text-base">리마인더 삭제</Text>
        </Pressable>
      </ScrollView>

      <DeleteConfirmModal
        visible={deleteModalVisible}
        title="리마인더 삭제"
        message={`"${reminder.title}"을(를) 삭제하시겠습니까?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModalVisible(false)}
      />
    </SafeAreaView>
  );
}
