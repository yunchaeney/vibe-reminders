import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = getDb();
    const body = await request.json();

    const existing = db.prepare("SELECT * FROM lists WHERE id = ?").get(id);
    if (!existing) {
      return NextResponse.json({ error: "리스트를 찾을 수 없습니다", status: 404 }, { status: 404 });
    }

    const fields: string[] = [];
    const values: any[] = [];

    for (const key of ["name", "color", "icon", "sort_order"] as const) {
      if (body[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(body[key]);
      }
    }

    if (fields.length === 0) {
      return NextResponse.json({ error: "수정할 필드가 없습니다", status: 400 }, { status: 400 });
    }

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    db.prepare(`UPDATE lists SET ${fields.join(", ")} WHERE id = ?`).run(...values);

    const updated = db.prepare("SELECT * FROM lists WHERE id = ?").get(id);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "리스트 수정 실패", status: 500 }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = getDb();

    const existing = db.prepare("SELECT * FROM lists WHERE id = ?").get(id);
    if (!existing) {
      return NextResponse.json({ error: "리스트를 찾을 수 없습니다", status: 404 }, { status: 404 });
    }

    db.prepare("DELETE FROM lists WHERE id = ?").run(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "리스트 삭제 실패", status: 500 }, { status: 500 });
  }
}
