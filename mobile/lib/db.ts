import * as SQLite from "expo-sqlite";
import * as Crypto from "expo-crypto";

function uuidv4(): string {
  return Crypto.randomUUID();
}

export const DEFAULT_LIST_ID = "00000000-0000-0000-0000-000000000001";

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
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  if (dbPromise) return dbPromise;

  dbPromise = (async () => {
    const instance = await SQLite.openDatabaseAsync("reminder.db");
    await instance.execAsync("PRAGMA journal_mode = WAL;");
    await instance.execAsync("PRAGMA foreign_keys = ON;");
    await initializeSchema(instance);
    db = instance;
    return instance;
  })();

  return dbPromise;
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

  const existing = await database.getFirstAsync<{ id: string }>(
    "SELECT id FROM lists WHERE id = ?",
    [DEFAULT_LIST_ID]
  );
  if (!existing) {
    await database.runAsync(
      "INSERT INTO lists (id, name, color, icon, sort_order) VALUES (?, ?, ?, ?, ?)",
      [DEFAULT_LIST_ID, "리마인더", "#007AFF", "📋", 0]
    );
  }
}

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
  if (id === DEFAULT_LIST_ID) return; // 기본 리스트 삭제 불가
  const database = await getDb();
  await database.runAsync("DELETE FROM lists WHERE id = ?", [id]);
}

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
