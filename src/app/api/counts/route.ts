import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const db = getDb();
    const today = new Date().toISOString().split("T")[0];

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

    return NextResponse.json({
      today: todayCount,
      scheduled: scheduledCount,
      all: allCount,
      flagged: flaggedCount,
    });
  } catch {
    return NextResponse.json({ error: "카운트 조회 실패", status: 500 }, { status: 500 });
  }
}
