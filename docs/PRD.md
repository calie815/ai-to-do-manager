# PRD – AI 기반 할 일 관리 서비스

## 1. 제품 개요

### 1.1 목적
본 제품은 개인 및 팀 사용자를 위한 **AI 기반 할 일 관리(To-do) 웹 애플리케이션**이다.  
기본적인 할 일 관리 기능(CRUD)을 제공하며, AI를 활용해 자연어 기반 할 일 생성과 일정 요약·분석을 지원한다.

### 1.2 핵심 가치
- 빠른 입력: 자연어 → 구조화된 할 일 자동 생성
- 명확한 관리: 검색·필터·정렬을 통한 효율적 관리
- 인사이트 제공: AI 요약을 통한 일/주 단위 생산성 분석

---

## 2. 주요 기능 정의

### 2.1 사용자 인증 (Authentication)
- 이메일/비밀번호 기반 로그인 및 회원가입
- Supabase Auth 사용
- 기능
  - 회원가입
  - 로그인
  - 로그아웃
  - 인증 상태 유지(Session)

---

### 2.2 할 일 관리 (CRUD)

#### 2.2.1 기능
- 할 일 생성(Create)
- 할 일 조회(Read)
- 할 일 수정(Update)
- 할 일 삭제(Delete)

#### 2.2.2 할 일 데이터 필드
| 필드명 | 타입 | 설명 |
|---|---|---|
| id | uuid | 할 일 고유 ID |
| user_id | uuid | 사용자 ID (users 테이블 FK) |
| title | text | 할 일 제목 |
| description | text | 할 일 설명 |
| created_date | timestamp | 생성일 |
| due_date | timestamp | 마감일 |
| priority | enum | high / medium / low |
| category | text[] | 업무, 개인, 학습 등 |
| completed | boolean | 완료 여부 |
| updated_at | timestamp | 수정일 |

---

### 2.3 검색 · 필터 · 정렬

#### 2.3.1 검색
- 제목(title), 설명(description) 기준 검색

#### 2.3.2 필터
- 우선순위: 높음 / 중간 / 낮음
- 카테고리: 업무 / 개인 / 학습 등
- 진행 상태
  - 진행 중 (completed = false, due_date >= today)
  - 완료 (completed = true)
  - 지연 (completed = false, due_date < today)

#### 2.3.3 정렬
- 우선순위순 (high → low)
- 마감일순 (오름차순)
- 생성일순 (최신순)

---

### 2.4 AI 할 일 생성 기능

#### 2.4.1 기능 설명
- 사용자가 자연어 문장을 입력하면 AI가 이를 분석해 구조화된 할 일 데이터로 변환
- Google Gemini API 활용

#### 2.4.2 입력 예시
```
내일 오전 10시에 팀 회의 준비
```

#### 2.4.3 출력 예시
```json
{
  "title": "팀 회의 준비",
  "description": "내일 오전 10시에 있을 팀 회의를 위해 자료 작성",
  "created_date": "2026-01-03T09:00:00",
  "due_date": "2026-01-04T10:00:00",
  "priority": "high",
  "category": ["업무"],
  "completed": false
}
```

#### 2.4.4 처리 흐름
1. 사용자 입력
2. Gemini API 프롬프트 전달
3. JSON 응답 파싱
4. 사용자 확인 후 DB 저장

---

### 2.5 AI 요약 및 분석 기능

#### 2.5.1 일일 요약
- 오늘 완료한 할 일 목록
- 남은 작업 요약

#### 2.5.2 주간 요약
- 주간 전체 할 일 수
- 완료율 (%)
- 카테고리별 작업 분포
- 우선순위별 처리 현황

#### 2.5.3 실행 방식
- “AI 요약 및 분석” 버튼 클릭 시 실행

---

## 3. 화면 구성 (IA)

### 3.1 로그인 / 회원가입 화면
- 이메일 입력
- 비밀번호 입력
- 로그인 / 회원가입 버튼

---

### 3.2 할 일 관리 메인 화면
- 상단
  - 검색 바
  - 필터 / 정렬 옵션
- 중앙
  - 할 일 리스트
- 하단/플로팅
  - 할 일 추가 버튼
  - AI 할 일 생성 버튼
  - AI 요약 및 분석 버튼

---

### 3.3 확장 화면 (통계 및 분석)
- 주간 활동량 그래프
- 완료율 차트
- 카테고리별 통계 시각화

---

## 4. 기술 스택

### 4.1 프론트엔드
- Next.js (App Router)
- Tailwind CSS
- shadcn/ui

### 4.2 백엔드 / 인프라
- Supabase
  - Auth
  - PostgreSQL
  - Row Level Security (RLS)

### 4.3 AI
- Google Gemini API

---

## 5. 데이터베이스 설계 (Supabase)

### 5.1 users
- Supabase Auth 기본 users 테이블 사용

### 5.2 todos 테이블
```sql
create table todos (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  description text,
  created_date timestamp with time zone default now(),
  due_date timestamp with time zone,
  priority text check (priority in ('high','medium','low')),
  category text[],
  completed boolean default false,
  updated_at timestamp with time zone default now()
);
```

### 5.3 보안 정책 (RLS)
- 사용자는 자신의 todos만 조회/수정/삭제 가능

---

## 6. 비기능 요구사항

- 반응형 UI (모바일/데스크톱)
- 초기 로딩 2초 이내
- AI 응답 실패 시 수동 입력 가능

---

## 7. 향후 확장 아이디어
- 캘린더 연동 (Google Calendar)
- 푸시 알림
- 팀/공유 할 일 기능
- 음성 입력 기반 할 일 생성
