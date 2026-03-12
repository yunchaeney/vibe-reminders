import { describe, it, expect, beforeEach } from "vitest";
import Database from "better-sqlite3";
import { initializeSchema } from "@/lib/db";

describe("DB 스키마", () => {
  let db: Database.Database;

  beforeEach(() => {
    db = new Database(":memory:");
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initializeSchema(db);
  });

  it("lists 테이블이 생성되어야 한다", () => {
    const table = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='lists'")
      .get();
    expect(table).toBeDefined();
  });

  it("reminders 테이블이 생성되어야 한다", () => {
    const table = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='reminders'")
      .get();
    expect(table).toBeDefined();
  });

  it("기본 리스트 '리마인더'가 자동 생성되어야 한다", () => {
    const list = db.prepare("SELECT * FROM lists WHERE name = '리마인더'").get() as any;
    expect(list).toBeDefined();
    expect(list.name).toBe("리마인더");
    expect(list.color).toBe("#007AFF");
  });

  it("리스트 삭제 시 하위 리마인더가 CASCADE 삭제되어야 한다", () => {
    const list = db.prepare("SELECT id FROM lists LIMIT 1").get() as any;

    db.prepare(
      "INSERT INTO reminders (id, list_id, title, sort_order) VALUES (?, ?, ?, ?)"
    ).run("r1", list.id, "테스트 리마인더", 0);

    db.prepare("DELETE FROM lists WHERE id = ?").run(list.id);

    const reminder = db.prepare("SELECT * FROM reminders WHERE id = 'r1'").get();
    expect(reminder).toBeUndefined();
  });
});
