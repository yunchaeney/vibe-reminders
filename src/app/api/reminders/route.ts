import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

export async function GET(request: Request) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const listId = searchParams.get("list_id");
    const smart = searchParams.get("smart");

    let query: string;
    let params: any[] = [];

    if (smart) {
      const today = new Date().toISOString().split("T")[0];
      switch (smart) {
        case "today":
          query = "SELECT * FROM reminders WHERE due_date = ? AND is_completed = 0 ORDER BY sort_order";
          params = [today];
          break;
        case "scheduled":
          query = "SELECT * FROM reminders WHERE due_date > ? AND is_completed = 0 ORDER BY due_date, sort_order";
          params = [today];
          break;
        case "all":
          query = "SELECT * FROM reminders WHERE is_completed = 0 ORDER BY sort_order";
          break;
        case "flagged":
          query = "SELECT * FROM reminders WHERE is_flagged = 1 AND is_completed = 0 ORDER BY sort_order";
          break;
        default:
          return NextResponse.json({ error: "잘못된 스마트 리스트 타입", status: 400 }, { status: 400 });
      }
    } else if (listId) {
      query = "SELECT * FROM reminders WHERE list_id = ? AND is_completed = 0 ORDER BY sort_order";
      params = [listId];
    } else {
      return NextResponse.json({ error: "list_id 또는 smart 파라미터가 필요합니다", status: 400 }, { status: 400 });
    }

    const reminders = db.prepare(query).all(...params);
    return NextResponse.json(reminders);
  } catch {
    return NextResponse.json({ error: "리마인더 조회 실패", status: 500 }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const db = getDb();
    const body = await request.json();
    const { list_id, title, notes, due_date, due_time, is_flagged = 0, priority = 0 } = body;

    if (!list_id || !title || typeof title !== "string" || title.trim() === "") {
      return NextResponse.json({ error: "list_id와 title은 필수입니다", status: 400 }, { status: 400 });
    }

    const listExists = db.prepare("SELECT id FROM lists WHERE id = ?").get(list_id);
    if (!listExists) {
      return NextResponse.json({ error: "리스트를 찾을 수 없습니다", status: 404 }, { status: 404 });
    }

    const maxOrder = db
      .prepare("SELECT MAX(sort_order) as max FROM reminders WHERE list_id = ?")
      .get(list_id) as any;
    const sortOrder = (maxOrder.max ?? -1) + 1;

    const id = uuidv4();
    db.prepare(
      `INSERT INTO reminders (id, list_id, title, notes, due_date, due_time, is_flagged, priority, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, list_id, title.trim(), notes || null, due_date || null, due_time || null, is_flagged, priority, sortOrder);

    const reminder = db.prepare("SELECT * FROM reminders WHERE id = ?").get(id);
    return NextResponse.json(reminder, { status: 201 });
  } catch {
    return NextResponse.json({ error: "리마인더 생성 실패", status: 500 }, { status: 500 });
  }
}
