# Apple 리마인더 모바일 클론 - 설계 문서

## 개요
Apple 리마인더 iOS 버전과 동일한 UI/UX를 가진 크로스 플랫폼(iOS/Android) 모바일 앱. React Native Expo 기반, 로컬 SQLite DB 사용.

## 기술 스택
- **프레임워크:** React Native + Expo (Managed Workflow)
- **언어:** TypeScript
- **네비게이션:** expo-router (파일 기반 스택 네비게이션)
- **DB:** expo-sqlite (로컬 파일 기반)
- **스타일:** NativeWind v4 (Tailwind CSS for RN)
- **알림:** expo-notifications (로컬 푸시 알림)
- **제스처:** react-native-gesture-handler + react-native-reanimated
- **테스트:** Jest + React Native Testing Library

## 아키텍처

독립 모바일 앱. 웹 서버 불필요. 모든 데이터는 기기 내 SQLite에 저장.

```
Expo App
├── expo-router (Stack Navigation)
├── expo-sqlite → local.db
├── expo-notifications (로컬 알림)
└── react-native-gesture-handler (스와이프)
```

**프로젝트 위치:** `reminder/mobile/` (기존 웹 프로젝트의 하위 디렉토리)

## 데이터 모델

웹 버전과 동일한 스키마. `is_flagged` 컬럼 제외, `notification_id` 추가.

### lists 테이블
| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | TEXT (UUID) | PK | |
| name | TEXT | NOT NULL | 리스트 이름 |
| color | TEXT | DEFAULT '#007AFF' | 헥스 컬러 |
| icon | TEXT | DEFAULT '📋' | 이모지 아이콘 |
| sort_order | INTEGER | NOT NULL, DEFAULT 0 | 정렬 순서 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | |
| updated_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | |

### reminders 테이블
| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | TEXT (UUID) | PK | |
| list_id | TEXT | NOT NULL, FK → lists.id, ON DELETE CASCADE | |
| title | TEXT | NOT NULL | 제목 |
| notes | TEXT | | 메모 |
| is_completed | INTEGER | NOT NULL, DEFAULT 0 | 완료 여부 |
| completed_at | DATETIME | | 완료 시각 |
| due_date | TEXT | | 마감일 (YYYY-MM-DD) |
| due_time | TEXT | | 알림 시간 (HH:MM) |
| priority | INTEGER | NOT NULL, DEFAULT 0 | 0=없음, 1=낮음, 2=중간, 3=높음 |
| notification_id | TEXT | | 스케줄된 로컬 알림 ID |
| sort_order | INTEGER | NOT NULL, DEFAULT 0 | 정렬 순서 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | |
| updated_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | |

**인덱스:**
- `idx_reminders_list_id` ON reminders(list_id)
- `idx_reminders_due_date` ON reminders(due_date)
- `idx_reminders_is_completed` ON reminders(is_completed)

**기본 리스트:** 앱 최초 실행 시 "리마인더" 기본 리스트 1개 자동 생성.

### 스마트 리스트 (쿼리 기반)
- **오늘:** `due_date = today AND is_completed = 0`
- **예정:** `due_date > today AND is_completed = 0`
- **전체:** `is_completed = 0`
- **완료됨:** `is_completed = 1 ORDER BY completed_at DESC`

## 화면 구성

### 네비게이션 (Apple 리마인더 iOS 방식)
Stack 네비게이션만 사용. 탭 바 없음.

```
홈 (/) → 리마인더 목록 (/list/[id]) → 리마인더 상세 (/reminder/[id])
                                          ↑
                               리스트 편집 모달
```

### 화면 상세

#### 1. 홈 화면 (`app/index.tsx`)
- 상단: 스마트 리스트 2x2 그리드 카드 (오늘/예정/전체/완료됨 + 각각 카운트)
- 하단: "나의 리스트" 섹션 (리스트 목록, 각각 색상 원형 + 이름 + 미완료 개수)
- 하단 툴바: "새로운 리마인더" 버튼 (좌하단) + "리스트 추가" 버튼 (우하단)
- 리스트/스마트 리스트 탭 시 리마인더 목록 화면으로 이동

#### 2. 리마인더 목록 (`app/list/[id].tsx`)
- 헤더: 리스트 이름 (리스트 색상) + 미완료 개수
- 목록: 리마인더 행 (체크 원형 + 제목 + 날짜/우선순위 뱃지)
- 스와이프: 왼쪽 → 삭제 (빨간), 오른쪽 → 완료 토글 (초록)
- 하단: "새로운 리마인더" 인라인 추가 (탭 시 텍스트 입력)
- 리마인더 탭 시 상세 편집 화면으로 이동
- 완료됨 스마트 리스트: 날짜별 그룹핑 (오늘/어제/M월 D일)

#### 3. 리마인더 상세 (`app/reminder/[id].tsx`)
- 제목 입력
- 메모 입력 (멀티라인)
- 날짜 선택 (DateTimePicker)
- 시간 선택 (DateTimePicker)
- 우선순위 선택 (없음/낮음/중간/높음)
- 삭제 버튼
- 뒤로가기 시 자동 저장

#### 4. 리스트 편집 (모달)
- 이름 입력
- 색상 팔레트 12종
- 이모지 아이콘 20종
- 생성/수정/삭제

## 모바일 전용 기능

### 푸시 알림 (expo-notifications)
- **트리거:** 리마인더에 날짜+시간 설정 시 로컬 알림 스케줄
- **알림 내용:** 제목 = 리마인더 제목, 본문 = 리스트 이름
- **날짜/시간 변경 시:** 기존 알림 취소(`cancelScheduledNotificationAsync`) → 재스케줄
- **완료/삭제 시:** 알림 취소
- **날짜만 있고 시간 없을 때:** 해당 날짜 오전 9시에 알림
- **앱 첫 실행:** 알림 권한 요청 (`requestPermissionsAsync`)
- **notification_id:** reminders 테이블에 저장하여 추적

### 스와이프 제스처
- **왼쪽 스와이프:** 삭제 (빨간 배경 + 휴지통 아이콘)
- **오른쪽 스와이프:** 완료/미완료 토글 (초록 배경 + 체크 아이콘)
- `react-native-gesture-handler`의 Swipeable 컴포넌트 사용
- `react-native-reanimated`로 부드러운 애니메이션

## 프로젝트 구조

```
mobile/
├── app/                         # expo-router 파일 기반 라우팅
│   ├── _layout.tsx              # 루트 Stack 레이아웃
│   ├── index.tsx                # 홈 화면
│   ├── list/
│   │   └── [id].tsx             # 리마인더 목록
│   └── reminder/
│       └── [id].tsx             # 리마인더 상세
├── components/
│   ├── SmartListGrid.tsx        # 2x2 스마트 리스트 카드 그리드
│   ├── SmartListCard.tsx        # 개별 스마트 리스트 카드
│   ├── ListItem.tsx             # 사용자 리스트 행
│   ├── ReminderRow.tsx          # 리마인더 행 (체크+제목+뱃지)
│   ├── SwipeableRow.tsx         # 스와이프 제스처 래퍼
│   ├── CheckCircle.tsx          # 완료 체크 원형
│   ├── AddReminderInput.tsx     # 인라인 리마인더 추가
│   ├── ListEditModal.tsx        # 리스트 생성/수정 모달
│   └── DeleteConfirmModal.tsx   # 삭제 확인 다이얼로그
├── lib/
│   ├── db.ts                    # expo-sqlite 연결 + 스키마 초기화 + CRUD 함수
│   ├── constants.ts             # 색상 12종, 아이콘 20종, 스마트 리스트 상수
│   └── notifications.ts         # 알림 스케줄/취소/권한 유틸
├── hooks/
│   ├── useLists.ts              # 리스트 CRUD (DB 직접 호출)
│   ├── useReminders.ts          # 리마인더 CRUD + 스마트 리스트 필터
│   └── useCounts.ts             # 스마트 리스트 카운트
├── app.json
├── package.json
└── tsconfig.json
```

## 웹 버전과의 차이점

| 항목 | 웹 | 모바일 |
|------|-----|--------|
| DB | better-sqlite3 (서버) | expo-sqlite (기기 내) |
| 데이터 접근 | API Routes (fetch) | DB 직접 호출 (동기) |
| 네비게이션 | 사이드바+메인 2단 | Stack (화면 전환) |
| 스타일 | Tailwind CSS v4 | NativeWind v4 |
| 알림 | 없음 | expo-notifications |
| 제스처 | 없음 | 스와이프 삭제/완료 |
| 깃발 | 없음 | 없음 |

## 디자인 가이드
- Apple 리마인더 iOS 디자인 최대한 재현
- 시스템 폰트 사용 (iOS: SF Pro, Android: Roboto)
- iOS/Android 모두 동일한 UI (플랫폼별 분기 최소화)
- 색상, 아이콘, 스마트 리스트 상수는 웹 버전과 동일

## 핵심 기능 요약
1. 리마인더 CRUD + 완료/취소 처리
2. 리스트(카테고리) 관리 — 이름, 색상, 이모지 아이콘
3. 날짜/시간 기반 마감일 + 로컬 푸시 알림
4. 우선순위 4단계
5. 스마트 리스트 4종 (오늘/예정/전체/완료됨)
6. 스와이프 제스처 (삭제/완료)
7. iOS + Android 크로스 플랫폼

## 범위 밖 (1차 제외)
- 웹-모바일 데이터 동기화
- 다크 모드
- 하위 작업 (서브태스크)
- 검색
- 드래그 앤 드롭 정렬
- 반복 리마인더
- 위젯
- 위치 기반 알림
