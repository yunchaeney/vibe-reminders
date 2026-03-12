# Apple 리마인더 클론 - 설계 문서

## 개요
Apple 리마인더와 동일한 UI/UX를 가진 웹 기반 개인용 리마인더 앱. 반응형 디자인으로 데스크톱/태블릿/모바일 모두 지원.

## 기술 스택
- **프레임워크:** Next.js (App Router) + TypeScript
- **스타일:** Tailwind CSS v4
- **DB:** better-sqlite3 (파일 기반)
- **API:** Next.js API Routes (REST)
- **인증:** 없음 (개인용)
- **테스트:** Vitest + Testing Library

## 아키텍처
단일 Next.js 앱으로 프론트엔드와 백엔드 모두 처리.

```
Next.js App Router
├── React (Server + Client Components)
├── API Routes (/api/*)
└── better-sqlite3 → reminder.db
```

## 데이터 모델

### lists 테이블
| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | TEXT (UUID) | PK | |
| name | TEXT | NOT NULL | 리스트 이름 |
| color | TEXT | DEFAULT '#007AFF' | 헥스 컬러 |
| icon | TEXT | DEFAULT 'list.bullet' | 아이콘 식별자 (이모지 사용) |
| sort_order | INTEGER | NOT NULL, DEFAULT 0 | created_at 기반 자동 할당 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | |
| updated_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | |

### reminders 테이블
| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | TEXT (UUID) | PK | |
| list_id | TEXT | NOT NULL, FK → lists.id, ON DELETE CASCADE | |
| title | TEXT | NOT NULL | 제목 |
| notes | TEXT | | 메모 |
| is_completed | BOOLEAN | NOT NULL, DEFAULT 0 | 완료 여부 |
| completed_at | DATETIME | | 완료 시각 |
| due_date | DATE | | 마감일 |
| due_time | TIME | | 알림 시간 |
| is_flagged | BOOLEAN | NOT NULL, DEFAULT 0 | 깃발 표시 |
| priority | INTEGER | NOT NULL, DEFAULT 0 | 0=없음, 1=낮음, 2=중간, 3=높음 |
| sort_order | INTEGER | NOT NULL, DEFAULT 0 | created_at 기반 자동 할당 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | |
| updated_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | |

**인덱스:**
- `idx_reminders_list_id` ON reminders(list_id)
- `idx_reminders_due_date` ON reminders(due_date)
- `idx_reminders_is_completed` ON reminders(is_completed)

**기본 리스트:** 앱 최초 실행 시 "리마인더" 기본 리스트 1개 자동 생성.

### 스마트 리스트 (쿼리 기반, 별도 테이블 없음)
- **오늘:** `due_date = today AND is_completed = false`
- **예정:** `due_date > today AND is_completed = false` (오늘 제외, 미래 항목만)
- **전체:** `is_completed = false`
- **깃발:** `is_flagged = true AND is_completed = false`

## API 엔드포인트

### 리스트 API
| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | /api/lists | 전체 리스트 조회 (리마인더 미완료 개수 포함) |
| POST | /api/lists | 리스트 생성 |
| PATCH | /api/lists/:id | 리스트 수정 |
| DELETE | /api/lists/:id | 리스트 삭제 (ON DELETE CASCADE로 하위 리마인더 자동 삭제) |

### 리마인더 API
| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | /api/reminders?list_id=uuid | 특정 리스트의 리마인더 조회 |
| GET | /api/reminders?smart=today\|scheduled\|all\|flagged | 스마트 리스트 조회 |
| POST | /api/reminders | 리마인더 생성 |
| PATCH | /api/reminders/:id | 리마인더 수정 |
| DELETE | /api/reminders/:id | 리마인더 삭제 |

### 카운트 API
| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | /api/counts | 스마트 리스트 4종 카운트 반환 { today, scheduled, all, flagged } |

### API 에러 응답 형식
```json
{ "error": "에러 메시지", "status": 400 }
```
HTTP 상태 코드: 400 (잘못된 요청), 404 (리소스 없음), 500 (서버 오류)

### 페이지네이션
개인용 앱이므로 페이지네이션 미적용. 전체 목록 반환.

## UI 구조

### 반응형 레이아웃

**데스크톱 (≥1024px):**
- 사이드바(260px 고정) + 메인 영역 + 상세 패널(300px, 선택 시)
- 3단 레이아웃

**태블릿 (768px ~ 1023px):**
- 사이드바(240px) + 메인 영역
- 상세 편집은 모달로 표시
- 사이드바 토글 가능

**모바일 (<768px):**
- 전체 화면 단일 뷰
- 사이드바 → 슬라이드 오버 드로어 (햄버거 메뉴)
- 리스트 선택 → 리마인더 목록 전체 화면
- 리마인더 선택 → 상세 편집 전체 화면 (뒤로 가기)
- 스마트 리스트 그리드: 2x2 유지

### 컴포넌트 트리
```
App
├── MobileHeader (모바일 전용: 햄버거 + 제목 + 뒤로가기)
│
├── Sidebar (데스크톱: 고정, 모바일: 드로어)
│   ├── SmartListGrid (2x2 그리드)
│   │   ├── SmartListCard ("오늘", 파란색, 카운트)
│   │   ├── SmartListCard ("예정", 빨간색, 카운트)
│   │   ├── SmartListCard ("전체", 검정색, 카운트)
│   │   └── SmartListCard ("깃발", 주황색, 카운트)
│   ├── Divider
│   ├── SectionHeader ("나의 리스트")
│   ├── MyLists
│   │   └── ListItem (색상 원형 + 이름 + 미완료 개수)
│   └── AddListButton
│
├── MainContent
│   ├── Header (리스트명 + 미완료 개수, 리스트 색상으로 표시)
│   ├── ReminderList
│   │   └── ReminderRow
│   │       ├── CheckCircle (리스트 색상, 클릭 시 완료 애니메이션)
│   │       ├── Title + Notes 미리보기 (1줄)
│   │       └── Badges (날짜, 깃발, 우선순위)
│   └── AddReminderButton ("리마인더 추가")
│
├── ReminderDetail (데스크톱: 우측 패널, 태블릿: 모달, 모바일: 전체 화면)
│   ├── 제목 입력
│   ├── 메모 입력 (textarea)
│   ├── 날짜 선택 (date input)
│   ├── 시간 선택 (time input)
│   ├── 우선순위 선택 (없음/낮음/중간/높음)
│   ├── 깃발 토글
│   └── 삭제 버튼
│
└── Modals
    ├── ListEditModal (이름, 색상 12종 팔레트, 아이콘 이모지 선택)
    └── DeleteConfirmModal (삭제될 리마인더 개수 표시)
```

### 핵심 인터랙션
- **완료 처리:** 체크 원 클릭 → 체크 애니메이션 → 800ms 후 목록에서 페이드아웃
- **완료 취소:** 완료 처리 직후 잠깐 표시되는 동안 다시 클릭하면 취소 가능
- **리마인더 편집:** 리마인더 행 클릭 → 상세 편집 패널 표시 (반응형에 따라 패널/모달/전체화면)
- **리마인더 추가:** "리마인더 추가" 클릭 → 리스트 최하단에 제목 입력 인라인 행 생성 → Enter로 저장, Escape로 취소
- **리스트 관리:** 리스트 항목의 편집 버튼(⋯)으로 수정/삭제
- **빈 상태:** 리마인더가 없을 때 중앙에 안내 텍스트 표시 ("리마인더 없음")

### 디자인 가이드
- Apple SF 스타일의 둥근 모서리 (border-radius: 10px)
- 시스템 폰트 (-apple-system, BlinkMacSystemFont, 'Segoe UI')
- 사이드바: 밝은 회색 배경 (#F2F2F7)
- 스마트 리스트 카드: 둥근 사각형 + 원형 아이콘 + 우측 상단 카운트
- 리스트 색상 팔레트 12종: 빨강, 주황, 노랑, 초록, 하늘, 파랑, 남색, 보라, 분홍, 갈색, 회색, 검정 (Apple 기본)
- 아이콘: 이모지 기반 (📋, 🏠, 💼, 🛒, 📚, ❤️ 등 미리 정의된 20종)
- 부드러운 전환 애니메이션 (150-300ms, ease-out)

### 에러 처리
- API 실패 시 토스트 알림으로 에러 메시지 표시 (3초 후 자동 닫힘)
- 낙관적 업데이트: 완료 토글은 즉시 UI 반영, 실패 시 롤백

## 테스트 전략
- **API 테스트:** Vitest로 각 API Route 단위 테스트 (CRUD 검증)
- **DB 테스트:** 인메모리 SQLite로 스키마/쿼리 테스트
- **컴포넌트 테스트:** Testing Library로 핵심 인터랙션 테스트 (완료 토글, 추가, 삭제)

## 핵심 기능 요약
1. 리마인더 CRUD + 완료/취소 처리
2. 리스트(카테고리) 관리 - 이름, 색상, 이모지 아이콘
3. 날짜/시간 기반 마감일 설정
4. 우선순위 4단계 (없음/낮음/중간/높음)
5. 스마트 리스트 4종 (오늘/예정/전체/깃발) + 카운트
6. 반응형 디자인 (데스크톱/태블릿/모바일)
7. 앱 최초 실행 시 기본 리스트 자동 생성

## 범위 밖 (1차에서 제외)
- 사용자 인증/로그인
- 하위 작업 (서브태스크)
- 검색 (브라우저 Ctrl+F로 대체)
- 드래그 앤 드롭 정렬
- 다크 모드
- 반복 리마인더
- 위치 기반 알림
- 다중 기기 동기화
- 완료된 리마인더 별도 조회 (1차에서 제외, 완료 시 사라짐)
