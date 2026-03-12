import { describe, it, expect, beforeEach } from "vitest";
import Database from "better-sqlite3";
import { initializeSchema } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

describe("리마인더 API 로직", () => {
  let db: Database.Database;
  let listId: string;

  beforeEach(() => {
    db = new Database(":memory:");
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initializeSchema(db);
    listId = (db.prepare("SELECT id FROM lists LIMIT 1").get() as any).id;
  });

  it("특정 리스트의 미완료 리마인더만 조회해야 한다", () => {
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, is_completed, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(uuidv4(), listId, "할 일 1", 0, 0);
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, is_completed, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(uuidv4(), listId, "완료됨", 1, 1);

    const reminders = db
      .prepare("SELECT * FROM reminders WHERE list_id = ? AND is_completed = 0 ORDER BY sort_order")
      .all(listId);

    expect(reminders).toHaveLength(1);
  });

  it("스마트 리스트 'today' 필터가 동작해야 한다", () => {
    const today = new Date().toISOString().split("T")[0];
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, due_date, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(uuidv4(), listId, "오늘 할 일", today, 0);
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, due_date, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(uuidv4(), listId, "내일 할 일", "2099-12-31", 1);

    const reminders = db
      .prepare("SELECT * FROM reminders WHERE due_date = ? AND is_completed = 0")
      .all(today);

    expect(reminders).toHaveLength(1);
    expect((reminders[0] as any).title).toBe("오늘 할 일");
  });

  it("스마트 리스트 'flagged' 필터가 동작해야 한다", () => {
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, is_flagged, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(uuidv4(), listId, "중요", 1, 0);
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, is_flagged, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(uuidv4(), listId, "일반", 0, 1);

    const reminders = db
      .prepare("SELECT * FROM reminders WHERE is_flagged = 1 AND is_completed = 0")
      .all();

    expect(reminders).toHaveLength(1);
    expect((reminders[0] as any).title).toBe("중요");
  });

  it("리마인더 완료 처리 시 completed_at이 설정되어야 한다", () => {
    const id = uuidv4();
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, sort_order) VALUES (?, ?, ?, ?)"
    ).run(id, listId, "할 일", 0);

    db.prepare(
      "UPDATE reminders SET is_completed = 1, completed_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).run(id);

    const reminder = db.prepare("SELECT * FROM reminders WHERE id = ?").get(id) as any;
    expect(reminder.is_completed).toBe(1);
    expect(reminder.completed_at).toBeDefined();
  });

  it("리마인더를 생성할 수 있어야 한다", () => {
    const id = uuidv4();
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, priority, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(id, listId, "새 할 일", 2, 0);

    const reminder = db.prepare("SELECT * FROM reminders WHERE id = ?").get(id) as any;
    expect(reminder.title).toBe("새 할 일");
    expect(reminder.priority).toBe(2);
  });

  it("리마인더를 삭제할 수 있어야 한다", () => {
    const id = uuidv4();
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, sort_order) VALUES (?, ?, ?, ?)"
    ).run(id, listId, "삭제할 것", 0);

    db.prepare("DELETE FROM reminders WHERE id = ?").run(id);
    const reminder = db.prepare("SELECT * FROM reminders WHERE id = ?").get(id);
    expect(reminder).toBeUndefined();
  });
});
