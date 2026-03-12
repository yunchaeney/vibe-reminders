import { describe, it, expect, beforeEach } from "vitest";
import Database from "better-sqlite3";
import { initializeSchema } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

describe("리스트 API 로직", () => {
  let db: Database.Database;

  beforeEach(() => {
    db = new Database(":memory:");
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initializeSchema(db);
  });

  it("전체 리스트 조회 시 리마인더 미완료 개수가 포함되어야 한다", () => {
    const list = db.prepare("SELECT id FROM lists LIMIT 1").get() as any;
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, sort_order) VALUES (?, ?, ?, ?)"
    ).run(uuidv4(), list.id, "할 일 1", 0);
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, is_completed, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(uuidv4(), list.id, "할 일 2", 1, 1);

    const lists = db
      .prepare(
        `SELECT l.*,
         (SELECT COUNT(*) FROM reminders r WHERE r.list_id = l.id AND r.is_completed = 0) as reminder_count
         FROM lists l ORDER BY l.sort_order`
      )
      .all() as any[];

    expect(lists).toHaveLength(1);
    expect(lists[0].reminder_count).toBe(1);
  });

  it("리스트를 생성할 수 있어야 한다", () => {
    const id = uuidv4();
    db.prepare(
      "INSERT INTO lists (id, name, color, icon, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(id, "쇼핑", "#FF3B30", "🛒", 1);

    const list = db.prepare("SELECT * FROM lists WHERE id = ?").get(id) as any;
    expect(list.name).toBe("쇼핑");
    expect(list.color).toBe("#FF3B30");
    expect(list.icon).toBe("🛒");
  });

  it("리스트를 수정할 수 있어야 한다", () => {
    const list = db.prepare("SELECT id FROM lists LIMIT 1").get() as any;
    db.prepare("UPDATE lists SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(
      "업무",
      list.id
    );

    const updated = db.prepare("SELECT * FROM lists WHERE id = ?").get(list.id) as any;
    expect(updated.name).toBe("업무");
  });

  it("리스트 삭제 시 하위 리마인더도 삭제되어야 한다", () => {
    const list = db.prepare("SELECT id FROM lists LIMIT 1").get() as any;
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, sort_order) VALUES (?, ?, ?, ?)"
    ).run("r1", list.id, "테스트", 0);

    db.prepare("DELETE FROM lists WHERE id = ?").run(list.id);

    const reminders = db.prepare("SELECT * FROM reminders WHERE list_id = ?").all(list.id);
    expect(reminders).toHaveLength(0);
  });
});
