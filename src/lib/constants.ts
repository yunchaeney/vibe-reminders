export const LIST_COLORS = [
  { name: "빨강", value: "#FF3B30" },
  { name: "주황", value: "#FF9500" },
  { name: "노랑", value: "#FFCC00" },
  { name: "초록", value: "#34C759" },
  { name: "하늘", value: "#5AC8FA" },
  { name: "파랑", value: "#007AFF" },
  { name: "남색", value: "#5856D6" },
  { name: "보라", value: "#AF52DE" },
  { name: "분홍", value: "#FF2D55" },
  { name: "갈색", value: "#A2845E" },
  { name: "회색", value: "#8E8E93" },
  { name: "검정", value: "#1C1C1E" },
] as const;

export const LIST_ICONS = [
  "📋", "📝", "🏠", "💼", "🛒", "📚", "❤️", "⭐",
  "🎯", "🎵", "✈️", "🍎", "💡", "🔧", "📞", "💰",
  "🎁", "📷", "🏋️", "🐾",
] as const;

export const SMART_LISTS = {
  today: { name: "오늘", color: "#007AFF", icon: "📅" },
  scheduled: { name: "예정", color: "#FF3B30", icon: "🗓️" },
  all: { name: "전체", color: "#1C1C1E", icon: "📥" },
  completed: { name: "완료됨", color: "#8E8E93", icon: "✅" },
} as const;

export type SmartListType = keyof typeof SMART_LISTS;
export type Priority = 0 | 1 | 2 | 3;

export const PRIORITY_LABELS: Record<Priority, string> = {
  0: "없음",
  1: "낮음",
  2: "중간",
  3: "높음",
};
