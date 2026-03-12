import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
  try {
    const db = getDb();
    const lists = db
      .prepare(
        `SELECT l.*,
         (SELECT COUNT(*) FROM reminders r WHERE r.list_id = l.id AND r.is_completed = 0) as reminder_count
         FROM lists l ORDER BY l.sort_order`
      )
      .all();
    return NextResponse.json(lists);
  } catch {
    return NextResponse.json({ error: "리스트 조회 실패", status: 500 }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const db = getDb();
    const body = await request.json();
    const { name, color = "#007AFF", icon = "📋" } = body;

    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json({ error: "리스트 이름은 필수입니다", status: 400 }, { status: 400 });
    }

    const maxOrder = db.prepare("SELECT MAX(sort_order) as max FROM lists").get() as any;
    const sortOrder = (maxOrder.max ?? -1) + 1;

    const id = uuidv4();
    db.prepare(
      "INSERT INTO lists (id, name, color, icon, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(id, name.trim(), color, icon, sortOrder);

    const list = db.prepare("SELECT * FROM lists WHERE id = ?").get(id);
    return NextResponse.json(list, { status: 201 });
  } catch {
    return NextResponse.json({ error: "리스트 생성 실패", status: 500 }, { status: 500 });
  }
}
