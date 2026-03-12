# Apple Reminders Clone

바이브코딩 연습을 위해 Apple 리마인더 앱을 클로닝한 프로젝트.

Claude Code + Superpowers 플러그인을 활용하여 브레인스토밍부터 구현까지 전 과정을 AI와 협업으로 진행했다.

## 기능

- 리마인더 생성/수정/삭제/완료
- 리스트(카테고리) 관리 — 이름, 색상 12종, 이모지 아이콘 20종
- 날짜/시간 기반 마감일 설정
- 우선순위 4단계 (없음/낮음/중간/높음)
- 스마트 리스트 4종 — 오늘, 예정, 전체, 완료됨(날짜별 그룹핑)
- 반응형 디자인 — 데스크톱(3단), 태블릿(2단+모달), 모바일(드로어)
- Apple 리마인더 macOS 디자인 재현

## 기술 스택

| 구분 | 기술 |
|------|------|
| 프레임워크 | Next.js 15 (App Router) + TypeScript |
| 스타일 | Tailwind CSS v4 |
| DB | better-sqlite3 (파일 기반 SQLite) |
| API | Next.js API Routes (REST) |
| 테스트 | Vitest + Testing Library |

## 실행 방법

```bash
npm install
npm run dev
```

http://localhost:3000 접속

## 바이브코딩 과정

이 프로젝트는 처음부터 끝까지 Claude Code와의 대화로 만들어졌다.

### 사용된 Claude Code 스킬 (Superpowers 플러그인)

| 스킬 | 용도 |
|------|------|
| `superpowers:brainstorming` | 아이디어 → 설계. 플랫폼, 기술 스택, 기능 범위, UI 구조를 1문 1답으로 정리 |
| `superpowers:writing-plans` | 설계 문서를 기반으로 14개 Task, 6개 Chunk의 구현 플랜 작성 |
| `superpowers:code-reviewer` (subagent) | 스펙 문서 리뷰 — DB 제약조건 누락, 스마트 리스트 쿼리 겹침 등 발견 |

### 사용된 플러그인

| 플러그인 | 설명 |
|----------|------|
| [Superpowers](https://github.com/anthropics/claude-code-superpowers) | 브레인스토밍, 플랜 작성, 코드 리뷰 등 구조화된 개발 워크플로우 제공 |

### 워크플로우

```
1. 브레인스토밍 (brainstorming 스킬)
   ├── 플랫폼 선택: 웹 앱
   ├── 기술 스택: Next.js + TypeScript + SQLite
   ├── 기능 범위: CRUD, 리스트, 날짜, 우선순위, 스마트 리스트
   ├── UI 설계: Apple 리마인더 디자인 복제 + 반응형
   └── 스펙 문서 작성 → 리뷰 → 수정

2. 플랜 작성 (writing-plans 스킬)
   ├── 파일 구조 설계
   ├── 14개 Task로 분해
   └── TDD 기반 단계별 구현 플랜

3. 구현
   ├── DB 레이어 + 테스트
   ├── API Routes (리스트/리마인더/카운트)
   ├── 커스텀 훅 3종
   ├── UI 컴포넌트 (사이드바/메인/상세/모달)
   └── 메인 페이지 통합

4. 피드백 반영
   └── 깃발 기능 제거 → 완료됨 스마트 리스트로 교체
```

## 프로젝트 구조

```
src/
├── app/
│   ├── api/
│   │   ├── lists/          # 리스트 CRUD API
│   │   ├── reminders/      # 리마인더 CRUD API
│   │   └── counts/         # 스마트 리스트 카운트 API
│   ├── layout.tsx
│   ├── page.tsx            # 메인 페이지 (모든 컴포넌트 통합)
│   └── globals.css
├── components/
│   ├── sidebar/            # 사이드바 (스마트 리스트 그리드, 리스트 목록)
│   ├── main/               # 메인 영역 (리마인더 목록, 인라인 추가)
│   ├── detail/             # 상세 편집 패널
│   └── modals/             # 리스트 편집, 삭제 확인 모달
├── hooks/                  # useLists, useReminders, useCounts
└── lib/
    ├── db.ts               # SQLite 연결 + 스키마
    └── constants.ts        # 색상, 아이콘, 스마트 리스트 상수
tests/
├── api/                    # API 로직 테스트
└── lib/                    # DB 스키마 테스트
```
