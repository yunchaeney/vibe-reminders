# Apple 리마인더 모바일 클론 구현 플랜

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apple 리마인더 iOS와 동일한 UI/UX의 크로스 플랫폼 모바일 앱 (React Native Expo)

**Architecture:** 독립 모바일 앱. 웹 서버 불필요. expo-sqlite로 기기 내 데이터 저장, expo-router로 Stack 네비게이션, expo-notifications로 로컬 푸시 알림. 모든 데이터 접근은 DB 직접 호출.

**Tech Stack:** React Native + Expo (Managed) / TypeScript / expo-router / expo-sqlite / NativeWind v4 / expo-notifications / react-native-gesture-handler + reanimated / Jest + RNTL

**스펙 문서:** `docs/superpowers/specs/2026-03-12-mobile-app-design.md`

---

## Chunk 1: 프로젝트 초기화 + DB 레이어

### Task 1: Expo 프로젝트 생성 + 의존성 설치

**Files:**
- Create: `mobile/` (Expo 프로젝트 루트)
- Create: `mobile/app.json`
- Create: `mobile/package.json`
- Create: `mobile/tsconfig.json`

- [ ] **Step 1: Expo 프로젝트 생성**

```bash
cd /Users/eve/code/reminder
npx create-expo-app mobile --template blank-typescript
```

- [ ] **Step 2: 핵심 의존성 설치**

```bash
cd /Users/eve/code/reminder/mobile
npx expo install expo-router expo-sqlite expo-notifications expo-linking expo-constants expo-status-bar react-native-gesture-handler react-native-reanimated react-native-screens react-native-safe-area-context @react-native-community/datetimepicker
```

- [ ] **Step 3: NativeWind v4 설치**

```bash
cd /Users/eve/code/reminder/mobile
npm install nativewind tailwindcss@^3.4 --save
npx tailwindcss init
```

- [ ] **Step 4: NativeWind 설정 — `tailwind.config.js`**

```js
// mobile/tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

- [ ] **Step 5: NativeWind 설정 — `global.css`**

```css
/* mobile/global.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 6: NativeWind 설정 — `babel.config.js` 업데이트**

```js
// mobile/babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: ["react-native-reanimated/plugin"],
  };
};
```

- [ ] **Step 7: `metro.config.js` 설정**

```js
// mobile/metro.config.js
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: "./global.css" });
```

- [ ] **Step 8: `nativewind-env.d.ts` 생성**

```ts
// mobile/nativewind-env.d.ts
/// <reference types="nativewind/types" />
```

- [ ] **Step 9: expo-router 설정 — `app.json` 수정**

`app.json`의 `expo` 객체에 다음 추가:

```json
{
  "expo": {
    "name": "리마인더",
    "slug": "reminder-mobile",
    "scheme": "reminder",
    "plugins": [
      "expo-router",
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#007AFF"
        }
      ]
    ],
    "experiments": {
      "typedRoutes": true
    }
  }
}
```

- [ ] **Step 10: Jest + RNTL 설치**

```bash
cd /Users/eve/code/reminder/mobile
npm install --save-dev jest @testing-library/react-native @testing-library/jest-native jest-expo @types/jest
```

`package.json`에 jest 설정 추가:

```json
{
  "jest": {
    "preset": "jest-expo",
    "transformIgnorePatterns": [
      "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg)"
    ],
    "setupFiles": ["@testing-library/jest-native/extend-expect"],
    "moduleNameMapper": {
      "^@/(.*)$": "<rootDir>/$1"
    }
  }
}
```

- [ ] **Step 11: uuid 설치**

```bash
cd /Users/eve/code/reminder/mobile
npm install uuid
npm install --save-dev @types/uuid
```

- [ ] **Step 12: 프로젝트 빌드 확인**

```bash
cd /Users/eve/code/reminder/mobile
npx expo start --clear
```

앱이 정상 시작되는지 확인 후 종료.

- [ ] **Step 13: 커밋**

```bash
cd /Users/eve/code/reminder
git add mobile/
git commit -m "feat(mobile): Expo 프로젝트 초기화 + 의존성 설치"
```

---

### Task 2: 상수 정의

**Files:**
- Create: `mobile/lib/constants.ts`

- [ ] **Step 1: 상수 파일 작성**

웹 버전(`src/lib/constants.ts`)과 동일한 상수. 그대로 복사.

```ts
// mobile/lib/constants.ts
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
```

- [ ] **Step 2: 커밋**

```bash
git add mobile/lib/constants.ts
git commit -m "feat(mobile): 상수 정의 (색상, 아이콘, 스마트 리스트, 우선순위)"
```

---

### Task 3: DB 스키마 + CRUD 함수

**Files:**
- Create: `mobile/lib/db.ts`

- [ ] **Step 1: 타입 정의 + DB 초기화 함수 작성**

```ts
// mobile/lib/db.ts
import * as SQLite from "expo-sqlite";
import { v4 as uuidv4 } from "uuid";

export interface List {
  id: string;
  name: string;
  color: string;
  icon: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Reminder {
  id: string;
  list_id: string;
  title: string;
  notes: string | null;
  is_completed: number;
  completed_at: string | null;
  due_date: string | null;
  due_time: string | null;
  priority: number;
  notification_id: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

let db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync("reminder.db");
    await db.execAsync("PRAGMA journal_mode = WAL;");
    await db.execAsync("PRAGMA foreign_keys = ON;");
    await initializeSchema(db);
  }
  return db;
}

export async function initializeSchema(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS lists (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT DEFAULT '#007AFF',
      icon TEXT DEFAULT '📋',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      notes TEXT,
      is_completed INTEGER NOT NULL DEFAULT 0,
      completed_at DATETIME,
      due_date TEXT,
      due_time TEXT,
      priority INTEGER NOT NULL DEFAULT 0,
      notification_id TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_reminders_list_id ON reminders(list_id);
    CREATE INDEX IF NOT EXISTS idx_reminders_due_date ON reminders(due_date);
    CREATE INDEX IF NOT EXISTS idx_reminders_is_completed ON reminders(is_completed);
  `);

  // 기본 리스트 생성
  const result = await database.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM lists"
  );
  if (result && result.count === 0) {
    await database.runAsync(
      "INSERT INTO lists (id, name, color, icon, sort_order) VALUES (?, ?, ?, ?, ?)",
      [uuidv4(), "리마인더", "#007AFF", "📋", 0]
    );
  }
}
```

- [ ] **Step 2: 리스트 CRUD 함수 작성**

`mobile/lib/db.ts`에 추가:

```ts
// --- 리스트 CRUD ---

export async function getAllLists(): Promise<List[]> {
  const database = await getDb();
  return database.getAllAsync<List>("SELECT * FROM lists ORDER BY sort_order");
}

export async function createList(name: string, color: string, icon: string): Promise<List> {
  const database = await getDb();
  const id = uuidv4();
  const maxOrder = await database.getFirstAsync<{ m: number }>(
    "SELECT COALESCE(MAX(sort_order), -1) as m FROM lists"
  );
  const sortOrder = (maxOrder?.m ?? -1) + 1;

  await database.runAsync(
    "INSERT INTO lists (id, name, color, icon, sort_order) VALUES (?, ?, ?, ?, ?)",
    [id, name, color, icon, sortOrder]
  );

  return (await database.getFirstAsync<List>("SELECT * FROM lists WHERE id = ?", [id]))!;
}

export async function updateList(id: string, data: Partial<Pick<List, "name" | "color" | "icon">>): Promise<void> {
  const database = await getDb();
  const fields: string[] = [];
  const values: any[] = [];

  if (data.name !== undefined) { fields.push("name = ?"); values.push(data.name); }
  if (data.color !== undefined) { fields.push("color = ?"); values.push(data.color); }
  if (data.icon !== undefined) { fields.push("icon = ?"); values.push(data.icon); }

  if (fields.length === 0) return;
  fields.push("updated_at = CURRENT_TIMESTAMP");
  values.push(id);

  await database.runAsync(
    `UPDATE lists SET ${fields.join(", ")} WHERE id = ?`,
    values
  );
}

export async function deleteList(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync("DELETE FROM lists WHERE id = ?", [id]);
}
```

- [ ] **Step 3: 리마인더 CRUD 함수 작성**

`mobile/lib/db.ts`에 추가:

```ts
// --- 리마인더 CRUD ---

export async function getReminders(listId: string): Promise<Reminder[]> {
  const database = await getDb();
  return database.getAllAsync<Reminder>(
    "SELECT * FROM reminders WHERE list_id = ? AND is_completed = 0 ORDER BY sort_order",
    [listId]
  );
}

export async function getSmartReminders(type: string): Promise<Reminder[]> {
  const database = await getDb();
  const today = new Date().toISOString().split("T")[0];

  switch (type) {
    case "today":
      return database.getAllAsync<Reminder>(
        "SELECT * FROM reminders WHERE due_date = ? AND is_completed = 0 ORDER BY sort_order",
        [today]
      );
    case "scheduled":
      return database.getAllAsync<Reminder>(
        "SELECT * FROM reminders WHERE due_date > ? AND is_completed = 0 ORDER BY due_date, sort_order",
        [today]
      );
    case "all":
      return database.getAllAsync<Reminder>(
        "SELECT * FROM reminders WHERE is_completed = 0 ORDER BY sort_order"
      );
    case "completed":
      return database.getAllAsync<Reminder>(
        "SELECT * FROM reminders WHERE is_completed = 1 ORDER BY completed_at DESC"
      );
    default:
      return [];
  }
}

export async function createReminder(listId: string, title: string): Promise<Reminder> {
  const database = await getDb();
  const id = uuidv4();
  const maxOrder = await database.getFirstAsync<{ m: number }>(
    "SELECT COALESCE(MAX(sort_order), -1) as m FROM reminders WHERE list_id = ?",
    [listId]
  );
  const sortOrder = (maxOrder?.m ?? -1) + 1;

  await database.runAsync(
    "INSERT INTO reminders (id, list_id, title, sort_order) VALUES (?, ?, ?, ?)",
    [id, listId, title, sortOrder]
  );

  return (await database.getFirstAsync<Reminder>("SELECT * FROM reminders WHERE id = ?", [id]))!;
}

export async function updateReminder(id: string, data: Partial<Omit<Reminder, "id" | "created_at">>): Promise<void> {
  const database = await getDb();
  const fields: string[] = [];
  const values: any[] = [];

  const allowedFields = [
    "title", "notes", "is_completed", "completed_at",
    "due_date", "due_time", "priority", "notification_id", "sort_order",
  ];

  for (const field of allowedFields) {
    if ((data as any)[field] !== undefined) {
      fields.push(`${field} = ?`);
      values.push((data as any)[field]);
    }
  }

  if (fields.length === 0) return;
  fields.push("updated_at = CURRENT_TIMESTAMP");
  values.push(id);

  await database.runAsync(
    `UPDATE reminders SET ${fields.join(", ")} WHERE id = ?`,
    values
  );
}

export async function deleteReminder(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync("DELETE FROM reminders WHERE id = ?", [id]);
}

export async function toggleReminder(id: string): Promise<Reminder> {
  const database = await getDb();
  const reminder = await database.getFirstAsync<Reminder>(
    "SELECT * FROM reminders WHERE id = ?", [id]
  );
  if (!reminder) throw new Error("Reminder not found");

  const newCompleted = reminder.is_completed ? 0 : 1;
  const completedAt = newCompleted ? new Date().toISOString() : null;

  await database.runAsync(
    "UPDATE reminders SET is_completed = ?, completed_at = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    [newCompleted, completedAt, id]
  );

  return (await database.getFirstAsync<Reminder>("SELECT * FROM reminders WHERE id = ?", [id]))!;
}

export async function getReminderById(id: string): Promise<Reminder | null> {
  const database = await getDb();
  return database.getFirstAsync<Reminder>("SELECT * FROM reminders WHERE id = ?", [id]);
}
```

- [ ] **Step 4: 카운트 함수 작성**

`mobile/lib/db.ts`에 추가:

```ts
// --- 카운트 ---

export interface SmartCounts {
  today: number;
  scheduled: number;
  all: number;
  completed: number;
}

export async function getSmartCounts(): Promise<SmartCounts> {
  const database = await getDb();
  const today = new Date().toISOString().split("T")[0];

  const todayCount = await database.getFirstAsync<{ c: number }>(
    "SELECT COUNT(*) as c FROM reminders WHERE due_date = ? AND is_completed = 0",
    [today]
  );
  const scheduledCount = await database.getFirstAsync<{ c: number }>(
    "SELECT COUNT(*) as c FROM reminders WHERE due_date > ? AND is_completed = 0",
    [today]
  );
  const allCount = await database.getFirstAsync<{ c: number }>(
    "SELECT COUNT(*) as c FROM reminders WHERE is_completed = 0"
  );
  const completedCount = await database.getFirstAsync<{ c: number }>(
    "SELECT COUNT(*) as c FROM reminders WHERE is_completed = 1"
  );

  return {
    today: todayCount?.c ?? 0,
    scheduled: scheduledCount?.c ?? 0,
    all: allCount?.c ?? 0,
    completed: completedCount?.c ?? 0,
  };
}

export async function getListCounts(): Promise<Record<string, number>> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ list_id: string; c: number }>(
    "SELECT list_id, COUNT(*) as c FROM reminders WHERE is_completed = 0 GROUP BY list_id"
  );
  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.list_id] = row.c;
  }
  return counts;
}
```

- [ ] **Step 5: 커밋**

```bash
git add mobile/lib/db.ts
git commit -m "feat(mobile): DB 스키마 + 리스트/리마인더/카운트 CRUD 함수"
```

---

### Task 4: 알림 유틸리티

**Files:**
- Create: `mobile/lib/notifications.ts`

- [ ] **Step 1: 알림 유틸 작성**

```ts
// mobile/lib/notifications.ts
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// 포그라운드 알림 표시 설정
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return false;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  return true;
}

export async function scheduleNotification(
  title: string,
  body: string,
  dueDate: string,
  dueTime: string | null
): Promise<string> {
  const [year, month, day] = dueDate.split("-").map(Number);
  let hour = 9;
  let minute = 0;

  if (dueTime) {
    const [h, m] = dueTime.split(":").map(Number);
    hour = h;
    minute = m;
  }

  const trigger = new Date(year, month - 1, day, hour, minute);

  // 과거 시간이면 알림 스케줄하지 않음
  if (trigger.getTime() <= Date.now()) {
    return "";
  }

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: trigger,
    },
  });

  return id;
}

export async function cancelNotification(notificationId: string): Promise<void> {
  if (notificationId) {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }
}
```

- [ ] **Step 2: 커밋**

```bash
git add mobile/lib/notifications.ts
git commit -m "feat(mobile): 알림 유틸리티 (권한 요청, 스케줄, 취소)"
```

---

## Chunk 2: 커스텀 훅 + 네비게이션

### Task 5: useLists 훅

**Files:**
- Create: `mobile/hooks/useLists.ts`

- [ ] **Step 1: 훅 작성**

```ts
// mobile/hooks/useLists.ts
import { useState, useEffect, useCallback } from "react";
import {
  type List,
  getAllLists,
  createList,
  updateList,
  deleteList,
  getListCounts,
} from "@/lib/db";

export function useLists() {
  const [lists, setLists] = useState<List[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [fetchedLists, fetchedCounts] = await Promise.all([
      getAllLists(),
      getListCounts(),
    ]);
    setLists(fetchedLists);
    setCounts(fetchedCounts);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addList = useCallback(async (name: string, color: string, icon: string) => {
    await createList(name, color, icon);
    await refresh();
  }, [refresh]);

  const editList = useCallback(async (id: string, data: Partial<Pick<List, "name" | "color" | "icon">>) => {
    await updateList(id, data);
    await refresh();
  }, [refresh]);

  const removeList = useCallback(async (id: string) => {
    await deleteList(id);
    await refresh();
  }, [refresh]);

  return { lists, counts, loading, refresh, addList, editList, removeList };
}
```

- [ ] **Step 2: 커밋**

```bash
git add mobile/hooks/useLists.ts
git commit -m "feat(mobile): useLists 훅"
```

---

### Task 6: useReminders 훅

**Files:**
- Create: `mobile/hooks/useReminders.ts`

- [ ] **Step 1: 훅 작성**

```ts
// mobile/hooks/useReminders.ts
import { useState, useEffect, useCallback } from "react";
import {
  type Reminder,
  getReminders,
  getSmartReminders,
  createReminder,
  updateReminder,
  deleteReminder,
  toggleReminder,
  getReminderById,
} from "@/lib/db";
import {
  scheduleNotification,
  cancelNotification,
} from "@/lib/notifications";
import type { SmartListType } from "@/lib/constants";

interface UseRemindersOptions {
  listId?: string;
  smartType?: SmartListType;
}

export function useReminders({ listId, smartType }: UseRemindersOptions) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    let result: Reminder[];
    if (smartType) {
      result = await getSmartReminders(smartType);
    } else if (listId) {
      result = await getReminders(listId);
    } else {
      result = [];
    }
    setReminders(result);
    setLoading(false);
  }, [listId, smartType]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addReminder = useCallback(async (title: string) => {
    if (!listId) return;
    await createReminder(listId, title);
    await refresh();
  }, [listId, refresh]);

  const editReminder = useCallback(async (
    id: string,
    data: Partial<Reminder>,
    listName?: string
  ) => {
    // 알림 처리: due_date 변경 시
    const existing = await getReminderById(id);
    if (existing) {
      // 기존 알림 취소
      if (existing.notification_id) {
        await cancelNotification(existing.notification_id);
        data.notification_id = null;
      }

      // 새 알림 스케줄
      const newDueDate = data.due_date !== undefined ? data.due_date : existing.due_date;
      const newDueTime = data.due_time !== undefined ? data.due_time : existing.due_time;
      const newTitle = data.title !== undefined ? data.title : existing.title;

      if (newDueDate) {
        const notifId = await scheduleNotification(
          newTitle,
          listName || "리마인더",
          newDueDate,
          newDueTime ?? null
        );
        if (notifId) {
          data.notification_id = notifId;
        }
      }
    }

    await updateReminder(id, data);
    await refresh();
  }, [refresh]);

  const removeReminder = useCallback(async (id: string) => {
    // 알림 취소
    const existing = await getReminderById(id);
    if (existing?.notification_id) {
      await cancelNotification(existing.notification_id);
    }
    await deleteReminder(id);
    await refresh();
  }, [refresh]);

  const toggle = useCallback(async (id: string) => {
    const updated = await toggleReminder(id);
    // 완료 시 알림 취소
    if (updated.is_completed && updated.notification_id) {
      await cancelNotification(updated.notification_id);
      await updateReminder(id, { notification_id: null });
    }
    await refresh();
  }, [refresh]);

  return { reminders, loading, refresh, addReminder, editReminder, removeReminder, toggle };
}
```

- [ ] **Step 2: 커밋**

```bash
git add mobile/hooks/useReminders.ts
git commit -m "feat(mobile): useReminders 훅 (알림 스케줄/취소 포함)"
```

---

### Task 7: useCounts 훅

**Files:**
- Create: `mobile/hooks/useCounts.ts`

- [ ] **Step 1: 훅 작성**

```ts
// mobile/hooks/useCounts.ts
import { useState, useEffect, useCallback } from "react";
import { type SmartCounts, getSmartCounts } from "@/lib/db";

export function useCounts() {
  const [counts, setCounts] = useState<SmartCounts>({
    today: 0,
    scheduled: 0,
    all: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const result = await getSmartCounts();
    setCounts(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { counts, loading, refresh };
}
```

- [ ] **Step 2: 커밋**

```bash
git add mobile/hooks/useCounts.ts
git commit -m "feat(mobile): useCounts 훅"
```

---

### Task 8: 루트 레이아웃 + Stack 네비게이션

**Files:**
- Create: `mobile/app/_layout.tsx`

- [ ] **Step 1: 루트 레이아웃 작성**

```tsx
// mobile/app/_layout.tsx
import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { requestPermissions } from "@/lib/notifications";
import "../global.css";

export default function RootLayout() {
  useEffect(() => {
    requestPermissions();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#F2F2F7" },
          animation: "slide_from_right",
        }}
      />
    </GestureHandlerRootView>
  );
}
```

- [ ] **Step 2: tsconfig.json 경로 별칭 설정**

`mobile/tsconfig.json` 수정:

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

- [ ] **Step 3: 커밋**

```bash
git add mobile/app/_layout.tsx mobile/tsconfig.json
git commit -m "feat(mobile): 루트 레이아웃 + Stack 네비게이션 + 경로 별칭"
```

---

## Chunk 3: 홈 화면

### Task 9: SmartListCard + SmartListGrid 컴포넌트

**Files:**
- Create: `mobile/components/SmartListCard.tsx`
- Create: `mobile/components/SmartListGrid.tsx`

- [ ] **Step 1: SmartListCard 작성**

```tsx
// mobile/components/SmartListCard.tsx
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
```

- [ ] **Step 2: SmartListGrid 작성**

```tsx
// mobile/components/SmartListGrid.tsx
import { View } from "react-native";
import { SmartListCard } from "./SmartListCard";
import { SMART_LISTS, type SmartListType } from "@/lib/constants";
import type { SmartCounts } from "@/lib/db";

interface SmartListGridProps {
  counts: SmartCounts;
}

export function SmartListGrid({ counts }: SmartListGridProps) {
  const types: SmartListType[] = ["today", "scheduled", "all", "completed"];

  return (
    <View className="flex-row flex-wrap px-3 mb-4">
      {types.map((type) => (
        <SmartListCard
          key={type}
          type={type}
          name={SMART_LISTS[type].name}
          icon={SMART_LISTS[type].icon}
          color={SMART_LISTS[type].color}
          count={counts[type]}
        />
      ))}
    </View>
  );
}
```

- [ ] **Step 3: 커밋**

```bash
git add mobile/components/SmartListCard.tsx mobile/components/SmartListGrid.tsx
git commit -m "feat(mobile): SmartListCard + SmartListGrid 컴포넌트"
```

---

### Task 10: ListItem 컴포넌트

**Files:**
- Create: `mobile/components/ListItem.tsx`

- [ ] **Step 1: ListItem 작성**

```tsx
// mobile/components/ListItem.tsx
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import type { List } from "@/lib/db";

interface ListItemProps {
  list: List;
  count: number;
  onLongPress?: () => void;
}

export function ListItem({ list, count, onLongPress }: ListItemProps) {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.push(`/list/${list.id}` as any)}
      onLongPress={onLongPress}
      className="flex-row items-center px-4 py-3 bg-white"
    >
      <View
        className="w-8 h-8 rounded-full items-center justify-center mr-3"
        style={{ backgroundColor: list.color }}
      >
        <Text className="text-sm">{list.icon}</Text>
      </View>
      <Text className="flex-1 text-base">{list.name}</Text>
      <Text className="text-base text-gray-400 mr-1">{count || ""}</Text>
      <Text className="text-gray-300 text-sm">›</Text>
    </Pressable>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add mobile/components/ListItem.tsx
git commit -m "feat(mobile): ListItem 컴포넌트"
```

---

### Task 11: ListEditModal 컴포넌트

**Files:**
- Create: `mobile/components/ListEditModal.tsx`

- [ ] **Step 1: 모달 작성**

```tsx
// mobile/components/ListEditModal.tsx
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
```

- [ ] **Step 2: 커밋**

```bash
git add mobile/components/ListEditModal.tsx
git commit -m "feat(mobile): ListEditModal 컴포넌트 (생성/편집/삭제)"
```

---

### Task 12: 홈 화면

**Files:**
- Create: `mobile/app/index.tsx`

- [ ] **Step 1: 홈 화면 작성**

```tsx
// mobile/app/index.tsx
import { useState, useCallback } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { SmartListGrid } from "@/components/SmartListGrid";
import { ListItem } from "@/components/ListItem";
import { ListEditModal } from "@/components/ListEditModal";
import { useLists } from "@/hooks/useLists";
import { useCounts } from "@/hooks/useCounts";
import type { List } from "@/lib/db";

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
            // 첫 번째 리스트로 이동하여 리마인더 추가
            if (lists.length > 0) {
              router.push(`/list/${lists[0].id}` as any);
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
        onDelete={editingList ? handleDeleteList : undefined}
        onClose={() => {
          setModalVisible(false);
          setEditingList(null);
        }}
      />
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: 빌드 확인**

```bash
cd /Users/eve/code/reminder/mobile
npx expo start --clear
```

홈 화면이 정상 렌더링되는지 확인.

- [ ] **Step 3: 커밋**

```bash
git add mobile/app/index.tsx
git commit -m "feat(mobile): 홈 화면 (스마트 리스트 그리드 + 나의 리스트 + 하단 툴바)"
```

---

## Chunk 4: 리마인더 목록 화면

### Task 13: CheckCircle + ReminderRow 컴포넌트

**Files:**
- Create: `mobile/components/CheckCircle.tsx`
- Create: `mobile/components/ReminderRow.tsx`

- [ ] **Step 1: CheckCircle 작성**

```tsx
// mobile/components/CheckCircle.tsx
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
```

- [ ] **Step 2: ReminderRow 작성**

```tsx
// mobile/components/ReminderRow.tsx
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { CheckCircle } from "./CheckCircle";
import { PRIORITY_LABELS, type Priority } from "@/lib/constants";
import type { Reminder } from "@/lib/db";

interface ReminderRowProps {
  reminder: Reminder;
  color?: string;
  onToggle: () => void;
}

export function ReminderRow({ reminder, color = "#007AFF", onToggle }: ReminderRowProps) {
  const router = useRouter();

  const priorityColor = {
    1: "#007AFF",
    2: "#FF9500",
    3: "#FF3B30",
  }[reminder.priority];

  return (
    <Pressable
      onPress={() => router.push(`/reminder/${reminder.id}` as any)}
      className="flex-row items-center px-4 py-3"
    >
      <CheckCircle
        checked={!!reminder.is_completed}
        color={color}
        onToggle={onToggle}
      />
      <View className="flex-1">
        <Text
          className={`text-base ${reminder.is_completed ? "line-through text-gray-400" : ""}`}
        >
          {reminder.title}
        </Text>
        <View className="flex-row items-center mt-0.5 gap-2">
          {reminder.due_date && (
            <Text className="text-xs text-gray-400">{reminder.due_date}</Text>
          )}
          {reminder.due_time && (
            <Text className="text-xs text-gray-400">{reminder.due_time}</Text>
          )}
          {reminder.priority > 0 && (
            <Text className="text-xs font-medium" style={{ color: priorityColor }}>
              {PRIORITY_LABELS[reminder.priority as Priority]}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}
```

- [ ] **Step 3: 커밋**

```bash
git add mobile/components/CheckCircle.tsx mobile/components/ReminderRow.tsx
git commit -m "feat(mobile): CheckCircle + ReminderRow 컴포넌트"
```

---

### Task 14: SwipeableRow 컴포넌트

**Files:**
- Create: `mobile/components/SwipeableRow.tsx`

- [ ] **Step 1: SwipeableRow 작성**

```tsx
// mobile/components/SwipeableRow.tsx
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
```

- [ ] **Step 2: 커밋**

```bash
git add mobile/components/SwipeableRow.tsx
git commit -m "feat(mobile): SwipeableRow 컴포넌트 (스와이프 삭제/완료)"
```

---

### Task 15: AddReminderInput 컴포넌트

**Files:**
- Create: `mobile/components/AddReminderInput.tsx`

- [ ] **Step 1: 인라인 입력 작성**

```tsx
// mobile/components/AddReminderInput.tsx
import { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";

interface AddReminderInputProps {
  onAdd: (title: string) => void;
  color?: string;
}

export function AddReminderInput({ onAdd, color = "#007AFF" }: AddReminderInputProps) {
  const [title, setTitle] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const handleSubmit = () => {
    if (title.trim()) {
      onAdd(title.trim());
      setTitle("");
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
```

- [ ] **Step 2: 커밋**

```bash
git add mobile/components/AddReminderInput.tsx
git commit -m "feat(mobile): AddReminderInput 컴포넌트 (인라인 추가)"
```

---

### Task 16: DeleteConfirmModal 컴포넌트

**Files:**
- Create: `mobile/components/DeleteConfirmModal.tsx`

- [ ] **Step 1: 삭제 확인 모달 작성**

```tsx
// mobile/components/DeleteConfirmModal.tsx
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
```

- [ ] **Step 2: 커밋**

```bash
git add mobile/components/DeleteConfirmModal.tsx
git commit -m "feat(mobile): DeleteConfirmModal 컴포넌트"
```

---

### Task 17: 리마인더 목록 화면

**Files:**
- Create: `mobile/app/list/[id].tsx`

- [ ] **Step 1: 목록 화면 작성**

```tsx
// mobile/app/list/[id].tsx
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
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const isSmartList = id in SMART_LISTS;
  const smartType = isSmartList ? (id as SmartListType) : undefined;

  const [list, setList] = useState<List | null>(null);
  const { reminders, loading, refresh, addReminder, removeReminder, toggle } = useReminders({
    listId: isSmartList ? undefined : id,
    smartType,
  });

  const [deleteTarget, setDeleteTarget] = useState<Reminder | null>(null);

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
                  <AddReminderInput onAdd={addReminder} color={headerColor} />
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
```

- [ ] **Step 2: 빌드 확인**

```bash
cd /Users/eve/code/reminder/mobile
npx expo start --clear
```

홈에서 리스트/스마트 리스트 탭 → 목록 화면 이동 확인. 스와이프 동작 확인.

- [ ] **Step 3: 커밋**

```bash
git add mobile/app/list/[id].tsx
git commit -m "feat(mobile): 리마인더 목록 화면 (스와이프, 인라인 추가, 스마트 리스트 지원)"
```

---

## Chunk 5: 리마인더 상세 화면

### Task 18: 리마인더 상세 화면

**Files:**
- Create: `mobile/app/reminder/[id].tsx`

- [ ] **Step 1: 상세 화면 작성**

```tsx
// mobile/app/reminder/[id].tsx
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
```

- [ ] **Step 2: 빌드 확인**

`@react-native-community/datetimepicker`는 Task 1 Step 2에서 이미 설치됨.


```bash
cd /Users/eve/code/reminder/mobile
npx expo start --clear
```

리마인더 탭 → 상세 화면 이동. 제목/메모/날짜/시간/우선순위 편집 확인. 뒤로가기 시 저장 확인.

- [ ] **Step 3: 커밋**

```bash
git add mobile/app/reminder/[id].tsx
git commit -m "feat(mobile): 리마인더 상세 화면 (날짜/시간 피커, 우선순위, 알림 스케줄)"
```

---

## Chunk 6: 통합 + 마무리

### Task 19: 전체 통합 테스트 + 최종 확인

- [ ] **Step 1: 앱 기동 + 전체 플로우 확인**

```bash
cd /Users/eve/code/reminder/mobile
npx expo start --clear
```

**확인 항목 체크리스트:**
1. 홈 화면: 스마트 리스트 4종 카운트 표시
2. 홈 화면: 나의 리스트 표시 + 미완료 개수
3. 리스트 추가: 이름/색상/아이콘 선택 → 생성
4. 리스트 편집: 롱프레스 → 편집 모달 → 수정/삭제
5. 리마인더 추가: 인라인 텍스트 입력 → 엔터
6. 리마인더 체크: 원형 탭 → 완료 토글
7. 스와이프: 왼쪽 = 삭제 (빨간), 오른쪽 = 완료 (초록)
8. 리마인더 상세: 제목/메모/날짜/시간/우선순위 편집 + 저장
9. 스마트 리스트: 오늘/예정/전체/완료됨 필터 동작
10. 완료됨: 날짜별 그룹핑
11. 알림: 날짜+시간 설정 시 푸시 알림 스케줄 (기기에서 확인)
12. 네비게이션: Stack 전환 애니메이션

- [ ] **Step 2: 최종 커밋**

```bash
cd /Users/eve/code/reminder
git add mobile/
git commit -m "feat(mobile): Apple 리마인더 모바일 클론 완성 (RN Expo)"
```
