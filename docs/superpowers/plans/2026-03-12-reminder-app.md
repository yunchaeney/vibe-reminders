# Apple 리마인더 클론 구현 플랜

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apple 리마인더와 동일한 UI/UX를 가진 반응형 웹 앱 구현

**Architecture:** Next.js App Router 단일 앱. better-sqlite3로 로컬 DB, API Routes로 REST CRUD, Tailwind CSS v4로 Apple 디자인 재현. 반응형 3단계 (데스크톱/태블릿/모바일).

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS v4, better-sqlite3, Vitest, Testing Library

**Spec:** `docs/superpowers/specs/2026-03-12-reminder-app-design.md`

---

## 파일 구조

```
reminder/
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # 루트 레이아웃 (폰트, 메타데이터)
│   │   ├── page.tsx                      # 메인 페이지 (Sidebar + MainContent 조합)
│   │   ├── globals.css                   # Tailwind 임포트 + 글로벌 스타일
│   │   └── api/
│   │       ├── lists/
│   │       │   ├── route.ts              # GET (전체 조회), POST (생성)
│   │       │   └── [id]/
│   │       │       └── route.ts          # PATCH (수정), DELETE (삭제)
│   │       ├── reminders/
│   │       │   ├── route.ts              # GET (조회+필터), POST (생성)
│   │       │   └── [id]/
│   │       │       └── route.ts          # PATCH (수정), DELETE (삭제)
│   │       └── counts/
│   │           └── route.ts              # GET (스마트 리스트 카운트)
│   ├── lib/
│   │   ├── db.ts                         # SQLite 연결 + 스키마 초기화 + 기본 리스트 생성
│   │   └── constants.ts                  # 색상 팔레트 12종 + 이모지 아이콘 20종
│   ├── components/
│   │   ├── sidebar/
│   │   │   ├── Sidebar.tsx               # 사이드바 컨테이너 (데스크톱: 고정, 모바일: 드로어)
│   │   │   ├── SmartListGrid.tsx         # 2x2 스마트 리스트 카드 그리드
│   │   │   ├── SmartListCard.tsx         # 개별 스마트 리스트 카드 (아이콘+카운트)
│   │   │   ├── ListItem.tsx              # 사용자 리스트 행 (색상 원형+이름+개수+편집)
│   │   │   └── AddListButton.tsx         # "리스트 추가" 버튼
│   │   ├── main/
│   │   │   ├── MainContent.tsx           # 메인 영역 컨테이너
│   │   │   ├── ContentHeader.tsx         # 리스트명 + 카운트 헤더
│   │   │   ├── ReminderList.tsx          # 리마인더 목록
│   │   │   ├── ReminderRow.tsx           # 개별 리마인더 행 (체크+제목+뱃지)
│   │   │   ├── CheckCircle.tsx           # 완료 체크 원형 버튼 (애니메이션)
│   │   │   └── AddReminderRow.tsx        # 인라인 리마인더 추가 행
│   │   ├── detail/
│   │   │   └── ReminderDetail.tsx        # 리마인더 상세 편집 패널/모달/전체화면
│   │   ├── modals/
│   │   │   ├── ListEditModal.tsx         # 리스트 생성/수정 모달
│   │   │   └── DeleteConfirmModal.tsx    # 삭제 확인 모달
│   │   ├── MobileHeader.tsx              # 모바일 헤더 (햄버거+제목+뒤로가기)
│   │   └── Toast.tsx                     # 에러 토스트 알림
│   └── hooks/
│       ├── useLists.ts                   # 리스트 CRUD 훅 (fetch + mutate)
│       ├── useReminders.ts               # 리마인더 CRUD 훅 (fetch + mutate)
│       └── useCounts.ts                  # 스마트 리스트 카운트 훅
├── tests/
│   ├── lib/
│   │   └── db.test.ts                    # DB 스키마 + 기본 리스트 테스트
│   └── api/
│       ├── lists.test.ts                 # 리스트 API CRUD 테스트
│       ├── reminders.test.ts             # 리마인더 API CRUD + 필터 테스트
│       └── counts.test.ts                # 카운트 API 테스트
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
└── vitest.config.ts
```

---

## Chunk 1: 프로젝트 초기화 + DB 레이어

### Task 1: Next.js 프로젝트 생성

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`

- [ ] **Step 1: Next.js 프로젝트 초기화**

```bash
cd /Users/eve/code/reminder
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

선택 옵션: Turbopack 사용

- [ ] **Step 2: 추가 의존성 설치**

```bash
npm install better-sqlite3 uuid
npm install -D @types/better-sqlite3 @types/uuid vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 3: Vitest 설정 파일 생성**

Create: `vitest.config.ts`

```typescript
import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 4: package.json에 test 스크립트 추가**

`package.json`의 scripts에 추가:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: 프로젝트 빌드 확인**

```bash
npm run build
```

Expected: 빌드 성공

- [ ] **Step 6: Git 초기화 + 커밋**

```bash
git init
git add -A
git commit -m "chore: Next.js 프로젝트 초기화 (TypeScript, Tailwind CSS, Vitest)"
```

---

### Task 2: DB 레이어 구현

**Files:**
- Create: `src/lib/db.ts`
- Test: `tests/lib/db.test.ts`

- [ ] **Step 1: DB 테스트 작성**

Create: `tests/lib/db.test.ts`

```typescript
import { describe, it, expect, beforeEach } from "vitest";
import Database from "better-sqlite3";

function initializeDb(db: Database.Database) {
  // 이 함수는 src/lib/db.ts에서 가져올 것 - 아직 미구현
  const { initializeSchema } = require("@/lib/db");
  initializeSchema(db);
}

describe("DB 스키마", () => {
  let db: Database.Database;

  beforeEach(() => {
    db = new Database(":memory:");
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
  });

  it("lists 테이블이 생성되어야 한다", () => {
    initializeDb(db);
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='lists'")
      .get();
    expect(tables).toBeDefined();
  });

  it("reminders 테이블이 생성되어야 한다", () => {
    initializeDb(db);
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='reminders'")
      .get();
    expect(tables).toBeDefined();
  });

  it("기본 리스트 '리마인더'가 자동 생성되어야 한다", () => {
    initializeDb(db);
    const list = db.prepare("SELECT * FROM lists WHERE name = '리마인더'").get() as any;
    expect(list).toBeDefined();
    expect(list.name).toBe("리마인더");
    expect(list.color).toBe("#007AFF");
  });

  it("리스트 삭제 시 하위 리마인더가 CASCADE 삭제되어야 한다", () => {
    initializeDb(db);
    const list = db.prepare("SELECT id FROM lists LIMIT 1").get() as any;

    db.prepare(
      "INSERT INTO reminders (id, list_id, title, sort_order) VALUES (?, ?, ?, ?)"
    ).run("r1", list.id, "테스트 리마인더", 0);

    db.prepare("DELETE FROM lists WHERE id = ?").run(list.id);

    const reminder = db.prepare("SELECT * FROM reminders WHERE id = 'r1'").get();
    expect(reminder).toBeUndefined();
  });
});
```

- [ ] **Step 2: 테스트 실행 - 실패 확인**

```bash
npm test -- tests/lib/db.test.ts
```

Expected: FAIL - `@/lib/db` 모듈 없음

- [ ] **Step 3: DB 모듈 구현**

Create: `src/lib/db.ts`

```typescript
import Database from "better-sqlite3";
import { v4 as uuidv4 } from "uuid";
import path from "path";

const DB_PATH = path.join(process.cwd(), "reminder.db");

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
    initializeSchema(_db);
  }
  return _db;
}

export function initializeSchema(db: Database.Database): void {
  db.exec(`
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
      is_flagged INTEGER NOT NULL DEFAULT 0,
      priority INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_reminders_list_id ON reminders(list_id);
    CREATE INDEX IF NOT EXISTS idx_reminders_due_date ON reminders(due_date);
    CREATE INDEX IF NOT EXISTS idx_reminders_is_completed ON reminders(is_completed);
  `);

  // 기본 리스트 생성 (없을 경우)
  const existing = db.prepare("SELECT COUNT(*) as count FROM lists").get() as any;
  if (existing.count === 0) {
    db.prepare(
      "INSERT INTO lists (id, name, color, icon, sort_order) VALUES (?, ?, ?, ?, ?)"
    ).run(uuidv4(), "리마인더", "#007AFF", "📋", 0);
  }
}
```

- [ ] **Step 4: 테스트 실행 - 통과 확인**

```bash
npm test -- tests/lib/db.test.ts
```

Expected: 4개 테스트 모두 PASS

- [ ] **Step 5: 커밋**

```bash
git add src/lib/db.ts tests/lib/db.test.ts vitest.config.ts
git commit -m "feat: SQLite DB 레이어 구현 (스키마 + 기본 리스트 자동 생성)"
```

---

### Task 3: 상수 정의 (색상 팔레트 + 아이콘)

**Files:**
- Create: `src/lib/constants.ts`

- [ ] **Step 1: 상수 파일 생성**

Create: `src/lib/constants.ts`

```typescript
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
  flagged: { name: "깃발", color: "#FF9500", icon: "🚩" },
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
git add src/lib/constants.ts
git commit -m "feat: 색상 팔레트 12종 + 이모지 아이콘 20종 + 스마트 리스트 상수 정의"
```

---

## Chunk 2: API Routes

### Task 4: 리스트 API 구현

**Files:**
- Create: `src/app/api/lists/route.ts`, `src/app/api/lists/[id]/route.ts`
- Test: `tests/api/lists.test.ts`

- [ ] **Step 1: 리스트 API 테스트 작성**

Create: `tests/api/lists.test.ts`

```typescript
import { describe, it, expect, beforeEach } from "vitest";
import Database from "better-sqlite3";
import { initializeSchema } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

// API 핸들러를 직접 테스트하기 위한 헬퍼
// Next.js API Route를 유닛 테스트하기 어려우므로 DB 레이어 직접 테스트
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
    expect(lists[0].reminder_count).toBe(1); // 미완료 1개만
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
```

- [ ] **Step 2: 테스트 실행 - 통과 확인**

```bash
npm test -- tests/api/lists.test.ts
```

Expected: 4개 모두 PASS (DB 로직만 테스트하므로 즉시 통과)

- [ ] **Step 3: 리스트 API Route 구현 (GET, POST)**

Create: `src/app/api/lists/route.ts`

```typescript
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
  } catch (error) {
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
  } catch (error) {
    return NextResponse.json({ error: "리스트 생성 실패", status: 500 }, { status: 500 });
  }
}
```

- [ ] **Step 4: 리스트 API Route 구현 (PATCH, DELETE)**

Create: `src/app/api/lists/[id]/route.ts`

```typescript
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
  } catch (error) {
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
  } catch (error) {
    return NextResponse.json({ error: "리스트 삭제 실패", status: 500 }, { status: 500 });
  }
}
```

- [ ] **Step 5: 커밋**

```bash
git add src/app/api/lists/ tests/api/lists.test.ts
git commit -m "feat: 리스트 API CRUD 구현 (GET/POST/PATCH/DELETE)"
```

---

### Task 5: 리마인더 API 구현

**Files:**
- Create: `src/app/api/reminders/route.ts`, `src/app/api/reminders/[id]/route.ts`
- Test: `tests/api/reminders.test.ts`

- [ ] **Step 1: 리마인더 API 테스트 작성**

Create: `tests/api/reminders.test.ts`

```typescript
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
```

- [ ] **Step 2: 테스트 실행 - 통과 확인**

```bash
npm test -- tests/api/reminders.test.ts
```

Expected: 6개 모두 PASS

- [ ] **Step 3: 리마인더 API Route 구현 (GET, POST)**

Create: `src/app/api/reminders/route.ts`

```typescript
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
  } catch (error) {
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
  } catch (error) {
    return NextResponse.json({ error: "리마인더 생성 실패", status: 500 }, { status: 500 });
  }
}
```

- [ ] **Step 4: 리마인더 API Route 구현 (PATCH, DELETE)**

Create: `src/app/api/reminders/[id]/route.ts`

```typescript
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = getDb();
    const body = await request.json();

    const existing = db.prepare("SELECT * FROM reminders WHERE id = ?").get(id);
    if (!existing) {
      return NextResponse.json({ error: "리마인더를 찾을 수 없습니다", status: 404 }, { status: 404 });
    }

    const fields: string[] = [];
    const values: any[] = [];

    for (const key of ["title", "notes", "due_date", "due_time", "is_flagged", "priority", "list_id", "sort_order"] as const) {
      if (body[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(body[key]);
      }
    }

    // 완료 처리 특별 로직
    if (body.is_completed !== undefined) {
      fields.push("is_completed = ?");
      values.push(body.is_completed);
      if (body.is_completed) {
        fields.push("completed_at = CURRENT_TIMESTAMP");
      } else {
        fields.push("completed_at = NULL");
      }
    }

    if (fields.length === 0) {
      return NextResponse.json({ error: "수정할 필드가 없습니다", status: 400 }, { status: 400 });
    }

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    db.prepare(`UPDATE reminders SET ${fields.join(", ")} WHERE id = ?`).run(...values);

    const updated = db.prepare("SELECT * FROM reminders WHERE id = ?").get(id);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "리마인더 수정 실패", status: 500 }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = getDb();

    const existing = db.prepare("SELECT * FROM reminders WHERE id = ?").get(id);
    if (!existing) {
      return NextResponse.json({ error: "리마인더를 찾을 수 없습니다", status: 404 }, { status: 404 });
    }

    db.prepare("DELETE FROM reminders WHERE id = ?").run(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "리마인더 삭제 실패", status: 500 }, { status: 500 });
  }
}
```

- [ ] **Step 5: 커밋**

```bash
git add src/app/api/reminders/ tests/api/reminders.test.ts
git commit -m "feat: 리마인더 API CRUD 구현 (스마트 리스트 필터 포함)"
```

---

### Task 6: 카운트 API 구현

**Files:**
- Create: `src/app/api/counts/route.ts`
- Test: `tests/api/counts.test.ts`

- [ ] **Step 1: 카운트 API 테스트 작성**

Create: `tests/api/counts.test.ts`

```typescript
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
```

- [ ] **Step 2: 테스트 실행 - 통과 확인**

```bash
npm test -- tests/api/counts.test.ts
```

Expected: PASS

- [ ] **Step 3: 카운트 API Route 구현**

Create: `src/app/api/counts/route.ts`

```typescript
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
  } catch (error) {
    return NextResponse.json({ error: "카운트 조회 실패", status: 500 }, { status: 500 });
  }
}
```

- [ ] **Step 4: 커밋**

```bash
git add src/app/api/counts/ tests/api/counts.test.ts
git commit -m "feat: 스마트 리스트 카운트 API 구현"
```

---

## Chunk 3: 커스텀 훅 + 사이드바 UI

### Task 7: 데이터 패칭 훅 구현

**Files:**
- Create: `src/hooks/useLists.ts`, `src/hooks/useReminders.ts`, `src/hooks/useCounts.ts`

- [ ] **Step 1: useLists 훅 구현**

Create: `src/hooks/useLists.ts`

```typescript
"use client";

import { useState, useEffect, useCallback } from "react";

export interface List {
  id: string;
  name: string;
  color: string;
  icon: string;
  sort_order: number;
  reminder_count: number;
  created_at: string;
  updated_at: string;
}

export function useLists() {
  const [lists, setLists] = useState<List[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLists = useCallback(async () => {
    try {
      const res = await fetch("/api/lists");
      if (!res.ok) throw new Error("리스트 조회 실패");
      const data = await res.json();
      setLists(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 에러");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLists();
  }, [fetchLists]);

  const createList = async (name: string, color: string, icon: string) => {
    const res = await fetch("/api/lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color, icon }),
    });
    if (!res.ok) throw new Error("리스트 생성 실패");
    await fetchLists();
  };

  const updateList = async (id: string, data: Partial<Pick<List, "name" | "color" | "icon">>) => {
    const res = await fetch(`/api/lists/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("리스트 수정 실패");
    await fetchLists();
  };

  const deleteList = async (id: string) => {
    const res = await fetch(`/api/lists/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("리스트 삭제 실패");
    await fetchLists();
  };

  return { lists, loading, error, fetchLists, createList, updateList, deleteList };
}
```

- [ ] **Step 2: useReminders 훅 구현**

Create: `src/hooks/useReminders.ts`

```typescript
"use client";

import { useState, useEffect, useCallback } from "react";
import type { SmartListType } from "@/lib/constants";

export interface Reminder {
  id: string;
  list_id: string;
  title: string;
  notes: string | null;
  is_completed: number;
  completed_at: string | null;
  due_date: string | null;
  due_time: string | null;
  is_flagged: number;
  priority: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface FetchParams {
  listId?: string;
  smart?: SmartListType;
}

export function useReminders(params: FetchParams) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReminders = useCallback(async () => {
    try {
      const searchParams = new URLSearchParams();
      if (params.smart) searchParams.set("smart", params.smart);
      else if (params.listId) searchParams.set("list_id", params.listId);
      else return;

      const res = await fetch(`/api/reminders?${searchParams}`);
      if (!res.ok) throw new Error("리마인더 조회 실패");
      const data = await res.json();
      setReminders(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 에러");
    } finally {
      setLoading(false);
    }
  }, [params.listId, params.smart]);

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  const createReminder = async (listId: string, title: string) => {
    const res = await fetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ list_id: listId, title }),
    });
    if (!res.ok) throw new Error("리마인더 생성 실패");
    await fetchReminders();
  };

  const updateReminder = async (id: string, data: Partial<Omit<Reminder, "id">>) => {
    const res = await fetch(`/api/reminders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("리마인더 수정 실패");
    await fetchReminders();
  };

  const deleteReminder = async (id: string) => {
    const res = await fetch(`/api/reminders/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("리마인더 삭제 실패");
    await fetchReminders();
  };

  return { reminders, loading, error, fetchReminders, createReminder, updateReminder, deleteReminder };
}
```

- [ ] **Step 3: useCounts 훅 구현**

Create: `src/hooks/useCounts.ts`

```typescript
"use client";

import { useState, useEffect, useCallback } from "react";

export interface SmartListCounts {
  today: number;
  scheduled: number;
  all: number;
  flagged: number;
}

export function useCounts() {
  const [counts, setCounts] = useState<SmartListCounts>({ today: 0, scheduled: 0, all: 0, flagged: 0 });
  const [loading, setLoading] = useState(true);

  const fetchCounts = useCallback(async () => {
    try {
      const res = await fetch("/api/counts");
      if (!res.ok) throw new Error("카운트 조회 실패");
      const data = await res.json();
      setCounts(data);
    } catch {
      // 실패 시 기존 값 유지
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  return { counts, loading, fetchCounts };
}
```

- [ ] **Step 4: 커밋**

```bash
git add src/hooks/
git commit -m "feat: 데이터 패칭 커스텀 훅 구현 (useLists, useReminders, useCounts)"
```

---

### Task 8: 사이드바 컴포넌트 구현

**Files:**
- Create: `src/components/sidebar/Sidebar.tsx`, `src/components/sidebar/SmartListGrid.tsx`, `src/components/sidebar/SmartListCard.tsx`, `src/components/sidebar/ListItem.tsx`, `src/components/sidebar/AddListButton.tsx`

- [ ] **Step 1: SmartListCard 컴포넌트 구현**

Create: `src/components/sidebar/SmartListCard.tsx`

```tsx
"use client";

interface SmartListCardProps {
  name: string;
  icon: string;
  color: string;
  count: number;
  isActive: boolean;
  onClick: () => void;
}

export function SmartListCard({ name, icon, color, count, isActive, onClick }: SmartListCardProps) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-start p-3 rounded-xl transition-colors duration-150
        ${isActive ? "bg-white shadow-sm" : "bg-white/60 hover:bg-white/80"}`}
    >
      <div className="flex items-center justify-between w-full mb-1">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-sm"
          style={{ backgroundColor: color }}
        >
          {icon}
        </div>
        <span className="text-2xl font-bold text-gray-900">{count}</span>
      </div>
      <span className="text-xs font-medium text-gray-500">{name}</span>
    </button>
  );
}
```

- [ ] **Step 2: SmartListGrid 컴포넌트 구현**

Create: `src/components/sidebar/SmartListGrid.tsx`

```tsx
"use client";

import { SmartListCard } from "./SmartListCard";
import { SMART_LISTS, type SmartListType } from "@/lib/constants";
import type { SmartListCounts } from "@/hooks/useCounts";

interface SmartListGridProps {
  counts: SmartListCounts;
  activeView: { type: "smart"; smart: SmartListType } | { type: "list"; listId: string };
  onSelect: (smart: SmartListType) => void;
}

export function SmartListGrid({ counts, activeView, onSelect }: SmartListGridProps) {
  const items: { key: SmartListType; count: number }[] = [
    { key: "today", count: counts.today },
    { key: "scheduled", count: counts.scheduled },
    { key: "all", count: counts.all },
    { key: "flagged", count: counts.flagged },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 p-3">
      {items.map(({ key, count }) => (
        <SmartListCard
          key={key}
          name={SMART_LISTS[key].name}
          icon={SMART_LISTS[key].icon}
          color={SMART_LISTS[key].color}
          count={count}
          isActive={activeView.type === "smart" && activeView.smart === key}
          onClick={() => onSelect(key)}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 3: ListItem 컴포넌트 구현**

Create: `src/components/sidebar/ListItem.tsx`

```tsx
"use client";

import type { List } from "@/hooks/useLists";

interface ListItemProps {
  list: List;
  isActive: boolean;
  onClick: () => void;
  onEdit: () => void;
}

export function ListItem({ list, isActive, onClick, onEdit }: ListItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-150
        ${isActive ? "bg-blue-500 text-white" : "hover:bg-gray-200/60 text-gray-900"}`}
    >
      <span
        className="w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0"
        style={{ backgroundColor: list.color }}
      >
        <span className="text-white text-[10px]">{list.icon}</span>
      </span>
      <span className="flex-1 text-left text-sm font-normal truncate">{list.name}</span>
      <span className={`text-sm ${isActive ? "text-white/80" : "text-gray-400"}`}>
        {list.reminder_count > 0 ? list.reminder_count : ""}
      </span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
        className={`opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity
          ${isActive ? "text-white/80 hover:text-white" : "text-gray-400 hover:text-gray-600"}`}
      >
        ⋯
      </button>
    </button>
  );
}
```

- [ ] **Step 4: AddListButton 컴포넌트 구현**

Create: `src/components/sidebar/AddListButton.tsx`

```tsx
"use client";

interface AddListButtonProps {
  onClick: () => void;
}

export function AddListButton({ onClick }: AddListButtonProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-500 hover:bg-gray-200/60 rounded-lg transition-colors"
    >
      <span className="text-lg">+</span>
      <span>리스트 추가</span>
    </button>
  );
}
```

- [ ] **Step 5: Sidebar 컨테이너 구현**

Create: `src/components/sidebar/Sidebar.tsx`

```tsx
"use client";

import { SmartListGrid } from "./SmartListGrid";
import { ListItem } from "./ListItem";
import { AddListButton } from "./AddListButton";
import type { SmartListType } from "@/lib/constants";
import type { SmartListCounts } from "@/hooks/useCounts";
import type { List } from "@/hooks/useLists";

export type ActiveView =
  | { type: "smart"; smart: SmartListType }
  | { type: "list"; listId: string };

interface SidebarProps {
  lists: List[];
  counts: SmartListCounts;
  activeView: ActiveView;
  isOpen: boolean;
  onSelectSmart: (smart: SmartListType) => void;
  onSelectList: (listId: string) => void;
  onAddList: () => void;
  onEditList: (list: List) => void;
  onClose: () => void;
}

export function Sidebar({
  lists,
  counts,
  activeView,
  isOpen,
  onSelectSmart,
  onSelectList,
  onAddList,
  onEditList,
  onClose,
}: SidebarProps) {
  return (
    <>
      {/* 모바일 오버레이 */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-[260px] bg-[#F2F2F7] z-50 flex flex-col
          transition-transform duration-300 ease-out
          lg:relative lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex-1 overflow-y-auto pt-2">
          <SmartListGrid
            counts={counts}
            activeView={activeView}
            onSelect={(smart) => {
              onSelectSmart(smart);
              onClose();
            }}
          />

          <div className="px-3 mt-2">
            <div className="border-t border-gray-300/50" />
          </div>

          <div className="px-3 mt-3">
            <h3 className="text-xs font-semibold text-gray-500 uppercase px-1 mb-1">
              나의 리스트
            </h3>
            <div className="space-y-0.5">
              {lists.map((list) => (
                <div key={list.id} className="group">
                  <ListItem
                    list={list}
                    isActive={activeView.type === "list" && activeView.listId === list.id}
                    onClick={() => {
                      onSelectList(list.id);
                      onClose();
                    }}
                    onEdit={() => onEditList(list)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-gray-300/50">
          <AddListButton onClick={onAddList} />
        </div>
      </aside>
    </>
  );
}
```

- [ ] **Step 6: 커밋**

```bash
git add src/components/sidebar/
git commit -m "feat: 사이드바 UI 구현 (스마트 리스트 그리드 + 리스트 목록 + 반응형 드로어)"
```

---

## Chunk 4: 메인 콘텐츠 UI

### Task 9: 메인 영역 컴포넌트 구현

**Files:**
- Create: `src/components/main/CheckCircle.tsx`, `src/components/main/ReminderRow.tsx`, `src/components/main/AddReminderRow.tsx`, `src/components/main/ContentHeader.tsx`, `src/components/main/ReminderList.tsx`, `src/components/main/MainContent.tsx`

- [ ] **Step 1: CheckCircle 컴포넌트 구현**

Create: `src/components/main/CheckCircle.tsx`

```tsx
"use client";

import { useState } from "react";

interface CheckCircleProps {
  color: string;
  isCompleted: boolean;
  onToggle: () => void;
}

export function CheckCircle({ color, isCompleted, onToggle }: CheckCircleProps) {
  const [animating, setAnimating] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (animating) return;
    setAnimating(true);
    onToggle();
    setTimeout(() => setAnimating(false), 800);
  };

  return (
    <button
      onClick={handleClick}
      className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300"
      style={{
        borderColor: color,
        backgroundColor: isCompleted ? color : "transparent",
      }}
    >
      {isCompleted && (
        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )}
    </button>
  );
}
```

- [ ] **Step 2: ReminderRow 컴포넌트 구현**

Create: `src/components/main/ReminderRow.tsx`

```tsx
"use client";

import { CheckCircle } from "./CheckCircle";
import { PRIORITY_LABELS, type Priority } from "@/lib/constants";
import type { Reminder } from "@/hooks/useReminders";

interface ReminderRowProps {
  reminder: Reminder;
  listColor: string;
  isSelected: boolean;
  onSelect: () => void;
  onToggleComplete: () => void;
}

export function ReminderRow({ reminder, listColor, isSelected, onSelect, onToggleComplete }: ReminderRowProps) {
  const priorityLabel = PRIORITY_LABELS[reminder.priority as Priority];

  return (
    <div
      onClick={onSelect}
      className={`flex items-start gap-3 px-4 py-2.5 cursor-pointer transition-colors duration-150 border-b border-gray-100
        ${isSelected ? "bg-blue-50" : "hover:bg-gray-50"}`}
    >
      <div className="pt-0.5">
        <CheckCircle
          color={listColor}
          isCompleted={!!reminder.is_completed}
          onToggle={onToggleComplete}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm ${reminder.is_completed ? "line-through text-gray-400" : "text-gray-900"}`}>
          {reminder.title}
        </p>
        {reminder.notes && (
          <p className="text-xs text-gray-400 truncate mt-0.5">{reminder.notes}</p>
        )}
        <div className="flex items-center gap-2 mt-0.5">
          {reminder.due_date && (
            <span className="text-xs text-gray-400">{reminder.due_date}</span>
          )}
          {reminder.priority > 0 && (
            <span className="text-xs text-orange-500">{"!".repeat(reminder.priority)} {priorityLabel}</span>
          )}
        </div>
      </div>
      {!!reminder.is_flagged && (
        <span className="text-orange-500 text-sm">🚩</span>
      )}
    </div>
  );
}
```

- [ ] **Step 3: AddReminderRow 컴포넌트 구현**

Create: `src/components/main/AddReminderRow.tsx`

```tsx
"use client";

import { useState } from "react";

interface AddReminderRowProps {
  onAdd: (title: string) => void;
  listColor: string;
}

export function AddReminderRow({ onAdd, listColor }: AddReminderRowProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");

  const handleSubmit = () => {
    if (title.trim()) {
      onAdd(title.trim());
      setTitle("");
    }
    setIsAdding(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === "Escape") {
      setTitle("");
      setIsAdding(false);
    }
  };

  if (isAdding) {
    return (
      <div className="flex items-center gap-3 px-4 py-2.5">
        <div
          className="w-5 h-5 rounded-full border-2 flex-shrink-0"
          style={{ borderColor: listColor }}
        />
        <input
          autoFocus
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleSubmit}
          onKeyDown={handleKeyDown}
          placeholder="새로운 리마인더"
          className="flex-1 text-sm bg-transparent outline-none placeholder-gray-400"
        />
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsAdding(true)}
      className="flex items-center gap-2 px-4 py-2.5 text-sm w-full hover:bg-gray-50 transition-colors"
      style={{ color: listColor }}
    >
      <span className="text-lg leading-none">+</span>
      <span>리마인더 추가</span>
    </button>
  );
}
```

- [ ] **Step 4: ContentHeader 컴포넌트 구현**

Create: `src/components/main/ContentHeader.tsx`

```tsx
"use client";

interface ContentHeaderProps {
  title: string;
  color: string;
  count: number;
}

export function ContentHeader({ title, color, count }: ContentHeaderProps) {
  return (
    <div className="px-4 pt-6 pb-3">
      <div className="flex items-baseline gap-3">
        <h1 className="text-3xl font-bold" style={{ color }}>
          {title}
        </h1>
        {count > 0 && (
          <span className="text-3xl font-bold text-gray-400">{count}</span>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: ReminderList 컴포넌트 구현**

Create: `src/components/main/ReminderList.tsx`

```tsx
"use client";

import { ReminderRow } from "./ReminderRow";
import type { Reminder } from "@/hooks/useReminders";

interface ReminderListProps {
  reminders: Reminder[];
  listColor: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleComplete: (id: string, currentState: number) => void;
}

export function ReminderList({ reminders, listColor, selectedId, onSelect, onToggleComplete }: ReminderListProps) {
  if (reminders.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
        리마인더 없음
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {reminders.map((reminder) => (
        <ReminderRow
          key={reminder.id}
          reminder={reminder}
          listColor={listColor}
          isSelected={selectedId === reminder.id}
          onSelect={() => onSelect(reminder.id)}
          onToggleComplete={() => onToggleComplete(reminder.id, reminder.is_completed)}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 6: MainContent 컨테이너 구현**

Create: `src/components/main/MainContent.tsx`

```tsx
"use client";

import { ContentHeader } from "./ContentHeader";
import { ReminderList } from "./ReminderList";
import { AddReminderRow } from "./AddReminderRow";
import type { Reminder } from "@/hooks/useReminders";

interface MainContentProps {
  title: string;
  color: string;
  reminders: Reminder[];
  selectedReminderId: string | null;
  currentListId: string | null; // null일 때 스마트 리스트 (추가 불가)
  onSelectReminder: (id: string) => void;
  onToggleComplete: (id: string, currentState: number) => void;
  onAddReminder: (title: string) => void;
}

export function MainContent({
  title,
  color,
  reminders,
  selectedReminderId,
  currentListId,
  onSelectReminder,
  onToggleComplete,
  onAddReminder,
}: MainContentProps) {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-white">
      <ContentHeader title={title} color={color} count={reminders.length} />
      <ReminderList
        reminders={reminders}
        listColor={color}
        selectedId={selectedReminderId}
        onSelect={onSelectReminder}
        onToggleComplete={onToggleComplete}
      />
      {currentListId && (
        <AddReminderRow onAdd={onAddReminder} listColor={color} />
      )}
    </div>
  );
}
```

- [ ] **Step 7: 커밋**

```bash
git add src/components/main/
git commit -m "feat: 메인 콘텐츠 UI 구현 (리마인더 목록, 체크 애니메이션, 인라인 추가)"
```

---

## Chunk 5: 상세 편집 + 모달 + 토스트

### Task 10: ReminderDetail 패널 구현

**Files:**
- Create: `src/components/detail/ReminderDetail.tsx`

- [ ] **Step 1: ReminderDetail 구현**

Create: `src/components/detail/ReminderDetail.tsx`

```tsx
"use client";

import { useState, useEffect } from "react";
import { LIST_COLORS, PRIORITY_LABELS, type Priority } from "@/lib/constants";
import type { Reminder } from "@/hooks/useReminders";

interface ReminderDetailProps {
  reminder: Reminder | null;
  onUpdate: (id: string, data: Partial<Reminder>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function ReminderDetail({ reminder, onUpdate, onDelete, onClose }: ReminderDetailProps) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [priority, setPriority] = useState<Priority>(0);
  const [isFlagged, setIsFlagged] = useState(false);

  useEffect(() => {
    if (reminder) {
      setTitle(reminder.title);
      setNotes(reminder.notes || "");
      setDueDate(reminder.due_date || "");
      setDueTime(reminder.due_time || "");
      setPriority(reminder.priority as Priority);
      setIsFlagged(!!reminder.is_flagged);
    }
  }, [reminder]);

  if (!reminder) return null;

  const handleSave = () => {
    onUpdate(reminder.id, {
      title: title.trim() || reminder.title,
      notes: notes || null,
      due_date: dueDate || null,
      due_time: dueTime || null,
      priority,
      is_flagged: isFlagged ? 1 : 0,
    });
  };

  return (
    <>
      {/* 모바일/태블릿 오버레이 */}
      <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={onClose} />

      <div className="fixed right-0 top-0 h-full w-full sm:w-[360px] lg:relative lg:w-[300px] bg-white border-l border-gray-200 z-50 flex flex-col">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <button onClick={onClose} className="text-blue-500 text-sm lg:hidden">
            뒤로
          </button>
          <h2 className="text-sm font-semibold">상세 정보</h2>
          <button onClick={handleSave} className="text-blue-500 text-sm font-medium">
            완료
          </button>
        </div>

        {/* 폼 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* 제목 */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSave}
            className="w-full text-base font-medium bg-gray-100 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="제목"
          />

          {/* 메모 */}
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={handleSave}
            rows={3}
            className="w-full text-sm bg-gray-100 rounded-lg px-3 py-2 outline-none resize-none focus:ring-2 focus:ring-blue-500"
            placeholder="메모"
          />

          {/* 날짜 */}
          <div className="bg-gray-100 rounded-lg px-3 py-2">
            <label className="text-xs text-gray-500 block mb-1">날짜</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                setTimeout(handleSave, 0);
              }}
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>

          {/* 시간 */}
          <div className="bg-gray-100 rounded-lg px-3 py-2">
            <label className="text-xs text-gray-500 block mb-1">시간</label>
            <input
              type="time"
              value={dueTime}
              onChange={(e) => {
                setDueTime(e.target.value);
                setTimeout(handleSave, 0);
              }}
              className="w-full text-sm bg-transparent outline-none"
            />
          </div>

          {/* 우선순위 */}
          <div className="bg-gray-100 rounded-lg px-3 py-2">
            <label className="text-xs text-gray-500 block mb-1">우선순위</label>
            <select
              value={priority}
              onChange={(e) => {
                setPriority(Number(e.target.value) as Priority);
                setTimeout(handleSave, 0);
              }}
              className="w-full text-sm bg-transparent outline-none"
            >
              {([0, 1, 2, 3] as Priority[]).map((p) => (
                <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
              ))}
            </select>
          </div>

          {/* 깃발 */}
          <div className="flex items-center justify-between bg-gray-100 rounded-lg px-3 py-2">
            <span className="text-sm">깃발</span>
            <button
              onClick={() => {
                setIsFlagged(!isFlagged);
                setTimeout(handleSave, 0);
              }}
              className={`text-lg ${isFlagged ? "text-orange-500" : "text-gray-300"}`}
            >
              🚩
            </button>
          </div>
        </div>

        {/* 삭제 버튼 */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={() => onDelete(reminder.id)}
            className="w-full text-red-500 text-sm py-2 hover:bg-red-50 rounded-lg transition-colors"
          >
            리마인더 삭제
          </button>
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/detail/
git commit -m "feat: 리마인더 상세 편집 패널 구현 (반응형: 패널/모달/전체화면)"
```

---

### Task 11: 모달 컴포넌트 구현

**Files:**
- Create: `src/components/modals/ListEditModal.tsx`, `src/components/modals/DeleteConfirmModal.tsx`

- [ ] **Step 1: ListEditModal 구현**

Create: `src/components/modals/ListEditModal.tsx`

```tsx
"use client";

import { useState, useEffect } from "react";
import { LIST_COLORS, LIST_ICONS } from "@/lib/constants";
import type { List } from "@/hooks/useLists";

interface ListEditModalProps {
  list: List | null; // null이면 새로 생성
  isOpen: boolean;
  onSave: (data: { name: string; color: string; icon: string }) => void;
  onClose: () => void;
}

export function ListEditModal({ list, isOpen, onSave, onClose }: ListEditModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(LIST_COLORS[5].value); // 파랑 기본
  const [icon, setIcon] = useState(LIST_ICONS[0]);

  useEffect(() => {
    if (list) {
      setName(list.name);
      setColor(list.color);
      setIcon(list.icon);
    } else {
      setName("");
      setColor(LIST_COLORS[5].value);
      setIcon(LIST_ICONS[0]);
    }
  }, [list, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), color, icon });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl w-[340px] max-h-[80vh] overflow-y-auto shadow-xl">
        <form onSubmit={handleSubmit}>
          {/* 헤더 */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <button type="button" onClick={onClose} className="text-blue-500 text-sm">
              취소
            </button>
            <h3 className="text-sm font-semibold">
              {list ? "리스트 수정" : "새로운 리스트"}
            </h3>
            <button
              type="submit"
              disabled={!name.trim()}
              className="text-blue-500 text-sm font-semibold disabled:opacity-40"
            >
              {list ? "완료" : "생성"}
            </button>
          </div>

          <div className="p-4 space-y-4">
            {/* 미리보기 */}
            <div className="flex justify-center">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-3xl"
                style={{ backgroundColor: color }}
              >
                <span>{icon}</span>
              </div>
            </div>

            {/* 이름 */}
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="리스트 이름"
              className="w-full text-center text-lg bg-gray-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />

            {/* 색상 팔레트 */}
            <div>
              <h4 className="text-xs text-gray-500 mb-2">색상</h4>
              <div className="grid grid-cols-6 gap-2">
                {LIST_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setColor(c.value)}
                    className={`w-10 h-10 rounded-full transition-transform ${
                      color === c.value ? "ring-2 ring-offset-2 ring-blue-500 scale-110" : ""
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            </div>

            {/* 아이콘 */}
            <div>
              <h4 className="text-xs text-gray-500 mb-2">아이콘</h4>
              <div className="grid grid-cols-5 gap-2">
                {LIST_ICONS.map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIcon(i)}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all
                      ${icon === i ? "bg-gray-200 ring-2 ring-blue-500" : "bg-gray-100 hover:bg-gray-200"}`}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: DeleteConfirmModal 구현**

Create: `src/components/modals/DeleteConfirmModal.tsx`

```tsx
"use client";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmModal({ isOpen, title, message, onConfirm, onCancel }: DeleteConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl w-[280px] shadow-xl overflow-hidden">
        <div className="p-5 text-center">
          <h3 className="text-base font-semibold mb-1">{title}</h3>
          <p className="text-sm text-gray-500">{message}</p>
        </div>
        <div className="border-t border-gray-200 flex">
          <button
            onClick={onCancel}
            className="flex-1 py-3 text-sm text-blue-500 font-medium border-r border-gray-200 hover:bg-gray-50"
          >
            취소
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 text-sm text-red-500 font-semibold hover:bg-gray-50"
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 커밋**

```bash
git add src/components/modals/
git commit -m "feat: 리스트 편집 모달 + 삭제 확인 모달 구현"
```

---

### Task 12: 토스트 + 모바일 헤더 구현

**Files:**
- Create: `src/components/Toast.tsx`, `src/components/MobileHeader.tsx`

- [ ] **Step 1: Toast 컴포넌트 구현**

Create: `src/components/Toast.tsx`

```tsx
"use client";

import { useEffect } from "react";

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(onDismiss, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-4 py-2.5 rounded-xl text-sm shadow-lg animate-fade-in">
      {message}
    </div>
  );
}
```

- [ ] **Step 2: MobileHeader 구현**

Create: `src/components/MobileHeader.tsx`

```tsx
"use client";

interface MobileHeaderProps {
  title: string;
  onMenuToggle: () => void;
  showBack?: boolean;
  onBack?: () => void;
}

export function MobileHeader({ title, onMenuToggle, showBack, onBack }: MobileHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-sm border-b border-gray-200 lg:hidden">
      {showBack ? (
        <button onClick={onBack} className="text-blue-500 text-sm">
          ← 뒤로
        </button>
      ) : (
        <button onClick={onMenuToggle} className="text-gray-600 text-xl">
          ☰
        </button>
      )}
      <h1 className="text-sm font-semibold">{title}</h1>
      <div className="w-8" />
    </div>
  );
}
```

- [ ] **Step 3: 커밋**

```bash
git add src/components/Toast.tsx src/components/MobileHeader.tsx
git commit -m "feat: 토스트 알림 + 모바일 헤더 구현"
```

---

## Chunk 6: 메인 페이지 통합 + 글로벌 스타일

### Task 13: 메인 페이지에서 모든 컴포넌트 통합

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: globals.css 수정**

Replace: `src/app/globals.css`

```css
@import "tailwindcss";

:root {
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}

body {
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow: hidden;
  height: 100dvh;
}

/* 토스트 애니메이션 */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 0.2s ease-out;
}

/* 스크롤바 스타일 */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c6;
  border-radius: 3px;
}
```

- [ ] **Step 2: layout.tsx 수정**

Replace: `src/app/layout.tsx`

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "리마인더",
  description: "Apple 리마인더 클론",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 3: 메인 페이지 구현**

Replace: `src/app/page.tsx`

```tsx
"use client";

import { useState, useCallback } from "react";
import { Sidebar, type ActiveView } from "@/components/sidebar/Sidebar";
import { MainContent } from "@/components/main/MainContent";
import { ReminderDetail } from "@/components/detail/ReminderDetail";
import { ListEditModal } from "@/components/modals/ListEditModal";
import { DeleteConfirmModal } from "@/components/modals/DeleteConfirmModal";
import { MobileHeader } from "@/components/MobileHeader";
import { Toast } from "@/components/Toast";
import { useLists, type List } from "@/hooks/useLists";
import { useReminders } from "@/hooks/useReminders";
import { useCounts } from "@/hooks/useCounts";
import { SMART_LISTS, type SmartListType } from "@/lib/constants";

export default function Home() {
  // 뷰 상태
  const [activeView, setActiveView] = useState<ActiveView>({ type: "smart", smart: "all" });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedReminderId, setSelectedReminderId] = useState<string | null>(null);

  // 모달 상태
  const [listModalOpen, setListModalOpen] = useState(false);
  const [editingList, setEditingList] = useState<List | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; list: List | null }>({
    open: false,
    list: null,
  });

  // 토스트
  const [toast, setToast] = useState<string | null>(null);

  // 데이터
  const { lists, fetchLists, createList, updateList, deleteList } = useLists();
  const { counts, fetchCounts } = useCounts();

  const fetchParams =
    activeView.type === "smart"
      ? { smart: activeView.smart }
      : { listId: activeView.listId };

  const { reminders, fetchReminders, createReminder, updateReminder, deleteReminder } =
    useReminders(fetchParams);

  // 현재 뷰 정보 계산
  const currentTitle =
    activeView.type === "smart"
      ? SMART_LISTS[activeView.smart].name
      : lists.find((l) => l.id === activeView.listId)?.name || "";

  const currentColor =
    activeView.type === "smart"
      ? SMART_LISTS[activeView.smart].color
      : lists.find((l) => l.id === activeView.listId)?.color || "#007AFF";

  const currentListId =
    activeView.type === "list" ? activeView.listId : null;

  const selectedReminder = reminders.find((r) => r.id === selectedReminderId) || null;

  // 새로고침 헬퍼
  const refreshAll = useCallback(async () => {
    await Promise.all([fetchLists(), fetchCounts(), fetchReminders()]);
  }, [fetchLists, fetchCounts, fetchReminders]);

  // 에러 헬퍼
  const withToast = async (fn: () => Promise<void>, errorMsg: string) => {
    try {
      await fn();
    } catch {
      setToast(errorMsg);
    }
  };

  // 핸들러
  const handleToggleComplete = async (id: string, currentState: number) => {
    await withToast(async () => {
      await updateReminder(id, { is_completed: currentState ? 0 : 1 });
      await refreshAll();
    }, "완료 처리 실패");
  };

  const handleAddReminder = async (title: string) => {
    if (!currentListId) return;
    await withToast(async () => {
      await createReminder(currentListId, title);
      await refreshAll();
    }, "리마인더 생성 실패");
  };

  const handleUpdateReminder = async (id: string, data: any) => {
    await withToast(async () => {
      await updateReminder(id, data);
      await refreshAll();
    }, "리마인더 수정 실패");
  };

  const handleDeleteReminder = async (id: string) => {
    setSelectedReminderId(null);
    await withToast(async () => {
      await deleteReminder(id);
      await refreshAll();
    }, "리마인더 삭제 실패");
  };

  const handleSaveList = async (data: { name: string; color: string; icon: string }) => {
    await withToast(async () => {
      if (editingList) {
        await updateList(editingList.id, data);
      } else {
        await createList(data.name, data.color, data.icon);
      }
      setListModalOpen(false);
      setEditingList(null);
      await refreshAll();
    }, "리스트 저장 실패");
  };

  const handleDeleteList = async () => {
    if (!deleteModal.list) return;
    const listId = deleteModal.list.id;
    setDeleteModal({ open: false, list: null });

    // 삭제한 리스트를 보고 있었다면 전체 뷰로 전환
    if (activeView.type === "list" && activeView.listId === listId) {
      setActiveView({ type: "smart", smart: "all" });
    }

    await withToast(async () => {
      await deleteList(listId);
      await refreshAll();
    }, "리스트 삭제 실패");
  };

  return (
    <div className="h-dvh flex flex-col">
      <MobileHeader
        title={currentTitle}
        onMenuToggle={() => setSidebarOpen(true)}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          lists={lists}
          counts={counts}
          activeView={activeView}
          isOpen={sidebarOpen}
          onSelectSmart={(smart) => {
            setActiveView({ type: "smart", smart });
            setSelectedReminderId(null);
          }}
          onSelectList={(listId) => {
            setActiveView({ type: "list", listId });
            setSelectedReminderId(null);
          }}
          onAddList={() => {
            setEditingList(null);
            setListModalOpen(true);
          }}
          onEditList={(list) => {
            setEditingList(list);
            setListModalOpen(true);
          }}
          onClose={() => setSidebarOpen(false)}
        />

        <MainContent
          title={currentTitle}
          color={currentColor}
          reminders={reminders}
          selectedReminderId={selectedReminderId}
          currentListId={currentListId}
          onSelectReminder={setSelectedReminderId}
          onToggleComplete={handleToggleComplete}
          onAddReminder={handleAddReminder}
        />

        {selectedReminder && (
          <ReminderDetail
            reminder={selectedReminder}
            onUpdate={handleUpdateReminder}
            onDelete={handleDeleteReminder}
            onClose={() => setSelectedReminderId(null)}
          />
        )}
      </div>

      <ListEditModal
        list={editingList}
        isOpen={listModalOpen}
        onSave={handleSaveList}
        onClose={() => {
          setListModalOpen(false);
          setEditingList(null);
        }}
      />

      <DeleteConfirmModal
        isOpen={deleteModal.open}
        title="리스트 삭제"
        message={
          deleteModal.list
            ? `"${deleteModal.list.name}" 리스트와 ${deleteModal.list.reminder_count}개의 리마인더가 삭제됩니다.`
            : ""
        }
        onConfirm={handleDeleteList}
        onCancel={() => setDeleteModal({ open: false, list: null })}
      />

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
```

- [ ] **Step 4: 개발 서버 실행 및 확인**

```bash
npm run dev
```

브라우저에서 http://localhost:3000 접속하여 확인:
- 사이드바 + 메인 영역 레이아웃 표시
- 스마트 리스트 4종 카드 표시
- 기본 리스트 "리마인더" 표시
- 리마인더 추가/완료/편집 동작

- [ ] **Step 5: 커밋**

```bash
git add src/app/
git commit -m "feat: 메인 페이지 통합 (사이드바+메인+상세+모달+반응형)"
```

---

### Task 14: .gitignore + 마무리

**Files:**
- Modify: `.gitignore`

- [ ] **Step 1: .gitignore에 DB 파일 추가**

`.gitignore`에 추가:
```
reminder.db
reminder.db-wal
reminder.db-shm
```

- [ ] **Step 2: 전체 테스트 실행**

```bash
npm test
```

Expected: 모든 테스트 PASS

- [ ] **Step 3: 빌드 확인**

```bash
npm run build
```

Expected: 빌드 성공

- [ ] **Step 4: 최종 커밋**

```bash
git add -A
git commit -m "chore: gitignore DB 파일 추가 + 프로젝트 마무리"
```

---

## 구현 순서 요약

| 순서 | Task | 내용 | 예상 커밋 |
|------|------|------|-----------|
| 1 | Task 1 | Next.js 프로젝트 초기화 | 1 |
| 2 | Task 2 | DB 레이어 (스키마 + 테스트) | 1 |
| 3 | Task 3 | 상수 정의 (색상, 아이콘) | 1 |
| 4 | Task 4 | 리스트 API CRUD | 1 |
| 5 | Task 5 | 리마인더 API CRUD | 1 |
| 6 | Task 6 | 카운트 API | 1 |
| 7 | Task 7 | 커스텀 훅 3종 | 1 |
| 8 | Task 8 | 사이드바 UI | 1 |
| 9 | Task 9 | 메인 콘텐츠 UI | 1 |
| 10 | Task 10 | 상세 편집 패널 | 1 |
| 11 | Task 11 | 모달 (리스트 편집 + 삭제 확인) | 1 |
| 12 | Task 12 | 토스트 + 모바일 헤더 | 1 |
| 13 | Task 13 | 메인 페이지 통합 | 1 |
| 14 | Task 14 | 마무리 (.gitignore, 테스트, 빌드) | 1 |
