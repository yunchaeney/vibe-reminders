import { describe, it, expect, beforeEach } from "vitest";
import Database from "better-sqlite3";
import { initializeSchema } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

describe("카운트 API 로직", () => {
  let db: Database.Database;
  let listId: string;

  beforeEach(() => {
    db = new Database(":memory:");
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initializeSchema(db);
    listId = (db.prepare("SELECT id FROM lists LIMIT 1").get() as any).id;
  });

  it("스마트 리스트 4종 카운트를 올바르게 반환해야 한다", () => {
    const today = new Date().toISOString().split("T")[0];

    // 오늘 + 깃발 (today=1, flagged=1, all=1)
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, due_date, is_flagged, sort_order) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(uuidv4(), listId, "오늘+깃발", today, 1, 0);

    // 미래 (scheduled=1, all=2)
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, due_date, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(uuidv4(), listId, "미래", "2099-12-31", 1);

    // 날짜없음 (all=3)
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, sort_order) VALUES (?, ?, ?, ?)"
    ).run(uuidv4(), listId, "날짜없음", 2);

    // 완료됨 (카운트 제외)
    db.prepare(
      "INSERT INTO reminders (id, list_id, title, is_completed, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(uuidv4(), listId, "완료", 1, 3);

    const todayCount = (
      db.prepare("SELECT COUNT(*) as c FROM reminders WHERE due_date = ? AND is_completed = 0").get(today) as any
    ).c;
    const scheduledCount = (
      db.prepare("SELECT COUNT(*) as c FROM reminders WHERE due_date > ? AND is_completed = 0").get(today) as any
    ).c;
    const allCount = (
      db.prepare("SELECT COUNT(*) as c FROM reminders WHERE is_completed = 0").get() as any
    ).c;
    const flaggedCount = (
      db.prepare("SELECT COUNT(*) as c FROM reminders WHERE is_flagged = 1 AND is_completed = 0").get() as any
    ).c;

    expect(todayCount).toBe(1);
    expect(scheduledCount).toBe(1);
    expect(allCount).toBe(3);
    expect(flaggedCount).toBe(1);
  });
});
