# PRD: AI 영수증 지출 관리 시스템
## Product Requirements Document

| 항목 | 내용 |
|------|------|
| 문서명 | AI 영수증 지출 관리 시스템 PRD |
| 작성일 | 2026-04-13 |
| 버전 | v1.5.0 |
| 상태 | 검토 중 |
| 기반 문서 | 개요서_AI_영수증_지출관리.md v1.0.0 |

---

## 목차

1. [제품 개요](#1-제품-개요)
2. [범위](#2-범위)
3. [사용자 스토리](#3-사용자-스토리)
4. [기능 요구사항](#4-기능-요구사항)
5. [비기능 요구사항](#5-비기능-요구사항)
6. [API 명세](#6-api-명세)
7. [데이터 모델](#7-데이터-모델)
8. [UI/UX 요구사항](#8-uiux-요구사항) *(디자인 시스템·화면 레이아웃·스타일 가이드 포함)*
9. [기술 스택](#9-기술-스택)
10. [프로젝트 구조](#10-프로젝트-구조)
11. [개발 일정](#11-개발-일정) *(우선순위·Phase별 세부 태스크 포함)*
12. [리스크 관리](#12-리스크-관리)
13. [향후 확장 로드맵](#13-향후-확장-로드맵)

---

## 1. 제품 개요

### 1.1 제품 비전

> 영수증 한 장으로 시작하는 스마트 가계부 — 촬영만 하면 AI가 알아서 기록하고 분석한다.

### 1.2 문제 정의 (Problem Statement)

| 문제 | 현재 상황 | 영향 |
|------|-----------|------|
| 수기 가계부의 번거로움 | 매 거래마다 직접 입력 필요 | 지속성 저하, 기록 누락 빈번 |
| 기존 앱의 높은 진입 장벽 | 항목·금액·카테고리 수동 분류 | 사용자 이탈률 증가 |
| 종이 영수증 관리 비효율 | 영수증 분실·훼손 빈번 | 지출 내역 사후 추적 불가 |
| AI 기술 활용 부재 | OCR 기능 없는 단순 입력 앱 중심 | 사용자 입력 부담 해소 불가 |

### 1.3 목표 사용자 (Target Personas)

| 페르소나 | 특징 | 핵심 니즈 |
|----------|------|-----------|
| 직장인 A (28세) | 외식·쇼핑 지출 多, 시간 부족 | 빠른 기록, 자동화 |
| 자영업자 B (42세) | 사업 경비 영수증 관리 필요 | 카테고리 분류, 내역 조회 |
| 가정주부 C (35세) | 생활비 절약 목표 | 소비 패턴 분석, 예산 확인 |

### 1.4 성공 지표 (Success Metrics)

| 지표 | 목표값 | 측정 방법 |
|------|--------|-----------|
| OCR 인식 정확도 | ≥ 90% | 샘플 영수증 100건 검증 |
| 업로드-저장 처리 시간 | ≤ 10초 | API 응답 시간 측정 |
| 사용자 만족도 | ≥ 4.0 / 5.0 | 베타 테스트 설문 |
| 월간 활성 사용자 유지율 | ≥ 60% | 4주차 재방문 비율 |

---

## 2. 범위 (Scope)

### 2.1 In-Scope (v1.0 포함)

- 영수증 이미지(JPG, PNG) 및 PDF 업로드
- Upstage Vision LLM 기반 OCR 분석 및 JSON 구조화
- SQLite DB 저장 및 CRUD (생성/조회/수정/삭제)
- 지출 내역 목록 조회 (날짜·카테고리 필터, 키워드 검색, 페이지네이션)
- AI 추출 결과 수동 수정
- 월별·카테고리별·일별 통계 차트 (Recharts)
- React + FastAPI 기반 웹 애플리케이션
- Vercel 프론트엔드 배포 (CI/CD)

### 2.2 Out-of-Scope (v1.0 제외)

- 회원가입 / 로그인 / 다중 사용자 지원
- 예산 설정 및 초과 알림 기능
- 모바일 앱 (React Native / PWA)
- Excel / CSV / PDF 내보내기
- PostgreSQL 마이그레이션
- AI 자동 소비 분석 리포트 생성
- 은행 계좌 연동

---

## 3. 사용자 스토리 (User Stories)

| ID | As a... | I want to... | So that... | 우선순위 |
|----|---------|--------------|------------|---------|
| US-01 | 사용자 | 영수증 이미지를 업로드하면 | 수기 입력 없이 지출을 기록할 수 있다 | Critical |
| US-02 | 사용자 | AI가 날짜·상호명·금액을 자동 추출하면 | 입력 오류를 최소화할 수 있다 | Critical |
| US-03 | 사용자 | AI 추출 결과를 수동으로 수정하면 | 잘못 인식된 내용을 바로잡을 수 있다 | High |
| US-04 | 사용자 | 날짜·카테고리로 지출을 필터링하면 | 원하는 기간·유형의 내역을 빠르게 찾을 수 있다 | High |
| US-05 | 사용자 | 월별·카테고리별 차트를 보면 | 내 소비 패턴을 시각적으로 파악할 수 있다 | High |
| US-06 | 사용자 | 원본 영수증 이미지를 확대 조회하면 | AI 추출 내용을 원본과 대조 검증할 수 있다 | Medium |
| US-07 | 사용자 | 등록된 영수증을 삭제하면 | 잘못 업로드한 내역을 제거할 수 있다 | Medium |

---

## 4. 기능 요구사항 (Functional Requirements)

### FR-01. 영수증 업로드 및 OCR 분석

**우선순위:** Critical

| ID | 요구사항 | 수락 기준 |
|----|----------|-----------|
| FR-01-1 | JPG, PNG, PDF 파일을 업로드할 수 있어야 한다 | 3가지 포맷 모두 업로드 성공 확인 |
| FR-01-2 | 드래그앤드롭으로 파일을 업로드할 수 있어야 한다 | 드래그 시 파일 인식 및 미리보기 표시 |
| FR-01-3 | 업로드 후 AI 분석 진행 상태를 표시해야 한다 | 로딩 프로그레스바 또는 스피너 노출 |
| FR-01-4 | Upstage Vision LLM이 날짜·상호명·항목명·수량·금액·합계를 추출해야 한다 | 6개 필드 모두 JSON으로 반환 |
| FR-01-5 | 파일 크기 10MB 초과 시 업로드를 거부해야 한다 | 오류 메시지 표시, 업로드 중단 |
| FR-01-6 | OCR 실패 시 사용자에게 오류 메시지를 표시해야 한다 | 오류 원인 포함 알림 노출 |

**OCR 출력 JSON 스펙:**
```json
{
  "date": "YYYY-MM-DD",
  "store_name": "string",
  "items": [
    { "name": "string", "quantity": 1, "price": 0 }
  ],
  "total": 0,
  "category": "string"
}
```

---

### FR-02. 지출 내역 저장 및 조회

**우선순위:** Critical

| ID | 요구사항 | 수락 기준 |
|----|----------|-----------|
| FR-02-1 | OCR 결과는 자동으로 SQLite DB에 저장되어야 한다 | 업로드 완료 후 DB 레코드 생성 확인 |
| FR-02-2 | 전체 영수증 목록을 최신순으로 조회할 수 있어야 한다 | `created_at` 내림차순 반환 |
| FR-02-3 | 날짜 범위로 영수증을 필터링할 수 있어야 한다 | 시작일~종료일 파라미터 적용 결과 검증 |
| FR-02-4 | 카테고리로 영수증을 필터링할 수 있어야 한다 | 선택 카테고리만 반환 확인 |
| FR-02-5 | 상호명 키워드로 검색할 수 있어야 한다 | 부분 일치(LIKE) 검색 결과 반환 |
| FR-02-6 | 목록은 페이지네이션을 지원해야 한다 | 페이지당 20건, 이전/다음 페이지 이동 가능 |

---

### FR-03. 지출 상세 조회 및 수동 수정

**우선순위:** High

| ID | 요구사항 | 수락 기준 |
|----|----------|-----------|
| FR-03-1 | 영수증 상세 페이지에서 원본 이미지를 썸네일로 볼 수 있어야 한다 | 이미지 정상 로드 확인 |
| FR-03-2 | 썸네일 클릭 시 원본 이미지를 확대 조회할 수 있어야 한다 | 모달로 원본 이미지 표시 |
| FR-03-3 | 상호명·날짜·항목·금액을 수동으로 수정할 수 있어야 한다 | 수정 저장 후 DB 반영 확인 |
| FR-03-4 | 항목 추가 및 삭제가 가능해야 한다 | 항목 변경 후 합계 자동 재계산 |
| FR-03-5 | 카테고리를 변경할 수 있어야 한다 | 선택한 카테고리로 DB 업데이트 확인 |
| FR-03-6 | 영수증 전체를 삭제할 수 있어야 한다 | 삭제 확인 다이얼로그 → DB 및 이미지 파일 삭제 |

---

### FR-04. 지출 통계 시각화

**우선순위:** High

| ID | 요구사항 | 수락 기준 |
|----|----------|-----------|
| FR-04-1 | 월별 지출 합계를 막대 차트(BarChart)로 표시해야 한다 | 최근 6개월 데이터 시각화 |
| FR-04-2 | 카테고리별 지출 비율을 파이 차트(PieChart)로 표시해야 한다 | 카테고리별 금액 및 비율(%) 표시 |
| FR-04-3 | 일별 지출 추이를 선 그래프(LineChart)로 표시해야 한다 | 선택 월의 일별 지출 금액 표시 |
| FR-04-4 | 통계 조회 기간을 사용자가 선택할 수 있어야 한다 | DateRangePicker로 필터 적용 |
| FR-04-5 | 메인 대시보드에서 주요 통계 요약을 확인할 수 있어야 한다 | 이번 달 총 지출·최다 지출 카테고리 표시 |

---

## 5. 비기능 요구사항 (Non-Functional Requirements)

### 5.1 성능 (Performance)

| 요구사항 | 목표값 |
|----------|--------|
| OCR 분석 포함 전체 처리 시간 | ≤ 10초 (네트워크 지연 제외) |
| 지출 목록 API 응답 시간 | ≤ 1초 |
| 통계 API 응답 시간 | ≤ 2초 |
| 프론트엔드 최초 콘텐츠 렌더링 (FCP) | ≤ 3초 |

### 5.2 보안 (Security)

| 요구사항 | 상세 내용 |
|----------|-----------|
| API Key 보호 | `UPSTAGE_API_KEY`는 서버 환경변수로만 관리, 클라이언트 미노출 |
| 파일 업로드 검증 | MIME 타입 + 확장자 화이트리스트 검증 (jpg, png, pdf만 허용) |
| 파일 크기 제한 | 업로드 파일 최대 10MB |
| SQL Injection 방지 | SQLAlchemy ORM 또는 파라미터 바인딩 사용 |
| 경로 순회 방지 | 업로드 파일명 UUID 재생성, 저장 경로 고정 |

### 5.3 가용성 및 배포 (Availability & Deployment)

| 요구사항 | 상세 내용 |
|----------|-----------|
| 프론트엔드 가용성 | Vercel CDN 기반 99.9% SLA |
| 환경변수 관리 | Vercel Dashboard에서 `UPSTAGE_API_KEY` 등 관리 |
| CI/CD | `main` 브랜치 push → Vercel 자동 빌드·배포 |
| PR Preview | Pull Request 생성 시 Preview URL 자동 생성 (QA 용이) |

### 5.4 유지보수성 (Maintainability)

| 요구사항 | 상세 내용 |
|----------|-----------|
| 브랜치 전략 | `main` / `develop` / `feature/*` / `hotfix/*` 4단계 전략 |
| 백엔드 모듈화 | FastAPI 라우터 분리 (receipts, stats, categories) |
| 프론트엔드 구조 | 컴포넌트 단위 분리, 페이지별 디렉토리 구성 |
| API 문서화 | FastAPI 자동 Swagger UI (`/docs`) 제공 |

---

## 6. API 명세 (API Specification)

### 6.1 엔드포인트 목록

| Method | URL | 설명 | 요청 | 응답 |
|--------|-----|------|------|------|
| `POST` | `/api/receipts/upload` | 영수증 업로드 및 OCR 분석 | `multipart/form-data` (file) | OCR JSON + receipt_id |
| `GET` | `/api/receipts` | 목록 조회 | Query: `page`, `limit`, `category`, `start_date`, `end_date`, `keyword` | receipts 배열 + pagination |
| `GET` | `/api/receipts/{id}` | 상세 조회 | — | receipt + items 배열 |
| `PUT` | `/api/receipts/{id}` | 영수증 수정 | JSON (store_name, date, category, items) | 수정된 receipt |
| `DELETE` | `/api/receipts/{id}` | 영수증 삭제 | — | `{ "success": true }` |
| `GET` | `/api/stats/summary` | 통계 데이터 조회 | Query: `start_date`, `end_date` | 월별/카테고리별 집계 |
| `GET` | `/api/categories` | 카테고리 목록 | — | categories 배열 |

### 6.2 공통 응답 형식

**성공 (2xx):**
```json
{
  "success": true,
  "data": {},
  "message": "string"
}
```

**실패 (4xx / 5xx):**
```json
{
  "success": false,
  "error": {
    "code": "UPLOAD_FAILED",
    "message": "파일 처리 중 오류가 발생했습니다."
  }
}
```

### 6.3 주요 에러 코드

| 코드 | HTTP 상태 | 설명 |
|------|-----------|------|
| `FILE_TOO_LARGE` | 413 | 파일 크기 10MB 초과 |
| `INVALID_FILE_TYPE` | 422 | 허용되지 않는 파일 형식 |
| `OCR_FAILED` | 502 | Upstage API 분석 실패 |
| `RECEIPT_NOT_FOUND` | 404 | 영수증 ID 없음 |
| `INTERNAL_ERROR` | 500 | 서버 내부 오류 |

---

## 7. 데이터 모델 (Data Model)

### 7.1 receipts 테이블

| 컬럼명 | 타입 | 제약조건 | 설명 |
|--------|------|----------|------|
| id | INTEGER | PK, AUTOINCREMENT | 영수증 고유 ID |
| store_name | TEXT | NOT NULL | 상호명 |
| date | DATE | NOT NULL | 구매 날짜 |
| total_amount | REAL | NOT NULL | 합계 금액 |
| category | TEXT | | 지출 카테고리 |
| image_path | TEXT | | 원본 이미지 저장 경로 |
| raw_json | TEXT | | LLM 출력 원본 JSON (감사 목적) |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 레코드 생성 시각 |

### 7.2 receipt_items 테이블

| 컬럼명 | 타입 | 제약조건 | 설명 |
|--------|------|----------|------|
| id | INTEGER | PK, AUTOINCREMENT | 항목 고유 ID |
| receipt_id | INTEGER | FK → receipts.id ON DELETE CASCADE | 영수증 참조 ID |
| item_name | TEXT | NOT NULL | 상품명 |
| quantity | INTEGER | DEFAULT 1 | 수량 |
| unit_price | REAL | NOT NULL | 단가 |
| total_price | REAL | NOT NULL | 소계 (수량 × 단가) |

### 7.3 카테고리 기본값

| 코드 | 표시명 |
|------|--------|
| `food` | 식료품 |
| `dining` | 외식 |
| `shopping` | 쇼핑 |
| `transport` | 교통 |
| `medical` | 의료/건강 |
| `culture` | 문화/여가 |
| `education` | 교육 |
| `etc` | 기타 |

---

## 8. UI/UX 요구사항 (UI/UX Requirements)

### 8.1 화면 목록 및 컴포넌트

| No. | 화면명 | Route | 주요 컴포넌트 |
|:---:|--------|-------|--------------|
| 1 | 메인 대시보드 | `/` | `SummaryCard`, `MonthlyBarChart`, `CategoryPieChart`, `RecentReceiptList` |
| 2 | 영수증 업로드 | `/upload` | `FileDropzone`, `UploadPreview`, `ProgressBar`, `AnalysisResult` |
| 3 | 지출 내역 목록 | `/receipts` | `FilterBar`, `ReceiptTable`, `Pagination` |
| 4 | 지출 상세/수정 | `/receipts/:id` | `ImageViewer`, `ReceiptForm`, `ItemEditor` |
| 5 | 통계 분석 | `/stats` | `DateRangePicker`, `MonthlyBarChart`, `CategoryPieChart`, `DailyLineChart` |

### 8.2 UX 원칙

| 원칙 | 구현 방식 |
|------|-----------|
| 즉각적 피드백 | 업로드·저장·삭제 모든 액션에 로딩 상태 표시 |
| 오류 가이드 | 실패 시 원인과 해결 방법을 함께 안내 |
| 반응형 레이아웃 | TailwindCSS 기반 모바일~데스크탑 대응 |
| 수정 용이성 | AI 추출 오류를 인라인 편집으로 즉시 수정 가능 |
| 데이터 무결성 | 삭제 전 확인 다이얼로그 필수 노출 |

### 8.3 업로드 UX 흐름

```
파일 선택 or 드래그앤드롭
        ↓
미리보기 표시 + [분석 시작] 버튼 활성화
        ↓
AI 분석 중... (프로그레스바 표시)      ← Upstage OCR 처리
        ↓
분석 결과 화면 (추출 데이터 미리보기)
        ↓
   [수정] ──────────── [저장]
      ↓                   ↓
   항목 편집 폼        저장 완료
      ↓
   [저장] → 지출 내역 목록으로 이동
```

### 8.4 화면 네비게이션 흐름

```
[메인 대시보드 /]
      │
      ├── [영수증 업로드 /upload]
      │         │
      │         └── [지출 상세/수정 /receipts/:id] ← OCR 후 자동 이동
      │                       │
      │                       └── [지출 내역 목록 /receipts] ← 저장 후 이동
      │
      ├── [지출 내역 목록 /receipts]
      │         │
      │         └── [지출 상세/수정 /receipts/:id]
      │
      └── [통계 분석 /stats]
```

### 8.5 디자인 시스템 (Design System)

#### 색상 팔레트 (Color Palette)

| 역할 | 토큰명 | HEX | 사용처 |
|------|--------|-----|--------|
| Primary | `blue-600` | `#2563EB` | 주요 버튼, 활성 링크, 강조 요소 |
| Primary Hover | `blue-700` | `#1D4ED8` | 버튼 호버 상태 |
| Success | `green-500` | `#22C55E` | 저장 완료, OCR 성공 배지 |
| Warning | `yellow-400` | `#FACC15` | 수동 수정 권장 안내 |
| Danger | `red-500` | `#EF4444` | 삭제 버튼, 오류 메시지 |
| Neutral Dark | `gray-900` | `#111827` | 본문 텍스트 |
| Neutral Mid | `gray-500` | `#6B7280` | 보조 텍스트, 레이블 |
| Neutral Light | `gray-100` | `#F3F4F6` | 배경, 카드 배경 |
| White | `white` | `#FFFFFF` | 카드·모달 표면 |

**차트 전용 색상 (Recharts):**

| 카테고리 | HEX |
|----------|-----|
| 식료품 | `#3B82F6` |
| 외식 | `#F97316` |
| 쇼핑 | `#A855F7` |
| 교통 | `#10B981` |
| 의료/건강 | `#EF4444` |
| 문화/여가 | `#F59E0B` |
| 교육 | `#6366F1` |
| 기타 | `#9CA3AF` |

---

#### 타이포그래피 (Typography)

| 용도 | Tailwind 클래스 | 크기 | 굵기 |
|------|----------------|------|------|
| 페이지 제목 | `text-2xl font-bold` | 24px | 700 |
| 섹션 제목 | `text-lg font-semibold` | 18px | 600 |
| 카드 제목 | `text-base font-medium` | 16px | 500 |
| 본문 | `text-sm text-gray-700` | 14px | 400 |
| 보조 텍스트 | `text-xs text-gray-500` | 12px | 400 |
| 금액 강조 | `text-xl font-bold text-blue-600` | 20px | 700 |

- 기본 폰트: 시스템 폰트 스택 (`font-sans`) — 한글 가독성 최우선
- 숫자·금액: `tabular-nums` 적용으로 세로 정렬 통일

---

#### 간격 및 레이아웃 기준 (Spacing & Layout)

| 항목 | 값 | Tailwind |
|------|----|----------|
| 페이지 패딩 | 24px | `p-6` |
| 카드 내부 패딩 | 16px / 24px | `p-4` / `p-6` |
| 컴포넌트 간 간격 | 16px | `gap-4` |
| 섹션 간 간격 | 32px | `mb-8` |
| 반응형 브레이크포인트 | sm: 640px / md: 768px / lg: 1024px / xl: 1280px | Tailwind 기본값 |

---

### 8.6 공통 레이아웃 구조

```
┌─────────────────────────────────────────────┐
│              Header (고정, h-16)             │
│  [로고]          [네비게이션]   [업로드 버튼] │
├──────────┬──────────────────────────────────┤
│          │                                  │
│ Sidebar  │        Main Content Area         │
│  (w-56)  │         (flex-1, p-6)            │
│          │                                  │
│ - 대시보드│                                  │
│ - 업로드  │                                  │
│ - 내역   │                                  │
│ - 통계   │                                  │
│          │                                  │
└──────────┴──────────────────────────────────┘
```

- **모바일 (< 768px):** Sidebar 숨김 → 하단 탭 네비게이션으로 전환
- **태블릿 (768px~1023px):** Sidebar 아이콘만 표시 (w-16)
- **데스크탑 (≥ 1024px):** Sidebar 전체 표시 (w-56)

---

### 8.7 컴포넌트 스타일 가이드

#### 버튼 (Button)

| 종류 | 클래스 | 사용처 |
|------|--------|--------|
| Primary | `bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2` | 저장, 분석 시작 |
| Secondary | `border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg px-4 py-2` | 취소, 뒤로가기 |
| Danger | `bg-red-500 hover:bg-red-600 text-white rounded-lg px-4 py-2` | 삭제 |
| Disabled | `bg-gray-200 text-gray-400 cursor-not-allowed rounded-lg px-4 py-2` | 비활성 상태 |

#### 카드 (Card)

```
bg-white rounded-xl shadow-sm border border-gray-100 p-6
```
- 호버 시: `hover:shadow-md transition-shadow`
- 선택 시: `ring-2 ring-blue-500`

#### 입력 필드 (Input)

```
border border-gray-300 rounded-lg px-3 py-2 text-sm
focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
```

#### 배지 (Badge) — 카테고리 표시

| 카테고리 | 색상 클래스 |
|----------|-------------|
| 식료품 | `bg-blue-100 text-blue-700` |
| 외식 | `bg-orange-100 text-orange-700` |
| 쇼핑 | `bg-purple-100 text-purple-700` |
| 교통 | `bg-green-100 text-green-700` |
| 기타 | `bg-gray-100 text-gray-600` |

공통 구조: `text-xs font-medium px-2 py-0.5 rounded-full`

#### 상태 표시 (Status)

| 상태 | 표현 방식 |
|------|-----------|
| 로딩 | 파란색 스피너 + "분석 중..." 텍스트 |
| 성공 | 초록색 체크 아이콘 + Toast (3초 자동 닫힘) |
| 오류 | 빨간색 느낌표 아이콘 + Toast (수동 닫기) |
| 빈 상태 | 회색 일러스트 + 안내 문구 + CTA 버튼 |

---

### 8.8 화면별 레이아웃 상세

#### 화면 1. 메인 대시보드 (`/`)

```
┌────────────────────────────────────────────────────────┐
│  [이번 달 지출]  [최다 카테고리]  [영수증 건수]  [평균] │  ← SummaryCard × 4
├────────────────────────────┬───────────────────────────┤
│                            │                           │
│   월별 지출 BarChart        │  카테고리별 PieChart       │
│   (최근 6개월)              │  (이번 달 비율)            │
│                            │                           │
├────────────────────────────┴───────────────────────────┤
│  최근 지출 내역 (5건)                    [전체 보기 →]  │
│  ┌──────────────────────────────────────────────────┐  │
│  │ 날짜 | 상호명 | 카테고리 | 금액                   │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘
```

#### 화면 2. 영수증 업로드 (`/upload`)

```
┌────────────────────────────────────────────────────────┐
│  영수증 업로드                                          │
├──────────────────────────┬─────────────────────────────┤
│                          │                             │
│  ┌────────────────────┐  │   분석 결과 미리보기         │
│  │                    │  │   ┌─────────────────────┐   │
│  │  파일을 이곳에     │  │   │ 날짜: 2025-04-10    │   │
│  │  드래그하거나      │  │   │ 상호명: 이마트       │   │
│  │  클릭하여 선택     │  │   │ 합계: ₩8,900        │   │
│  │                    │  │   │ 카테고리: 식료품    │   │
│  │  [파일 선택]       │  │   └─────────────────────┘   │
│  └────────────────────┘  │                             │
│  JPG, PNG, PDF / 최대10MB│   [수정]     [저장]          │
│                          │                             │
└──────────────────────────┴─────────────────────────────┘
```

#### 화면 3. 지출 내역 목록 (`/receipts`)

```
┌────────────────────────────────────────────────────────┐
│  지출 내역                                [+ 영수증 추가]│
├────────────────────────────────────────────────────────┤
│  [기간 선택▼]  [카테고리▼]  [검색창         🔍]         │  ← FilterBar
├────────────────────────────────────────────────────────┤
│  날짜       │ 상호명     │ 카테고리 │ 금액    │ 작업      │
│─────────────┼────────────┼──────────┼─────────┼──────────│
│  2025-04-10 │ 이마트     │ 식료품   │ ₩8,900 │ [상세][삭제]│
│  2025-04-09 │ 스타벅스   │ 외식     │ ₩6,500 │ [상세][삭제]│
├────────────────────────────────────────────────────────┤
│             ← 1 2 3 ... 10 →                           │  ← Pagination
└────────────────────────────────────────────────────────┘
```

#### 화면 4. 지출 상세/수정 (`/receipts/:id`)

```
┌────────────────────────────────────────────────────────┐
│  ← 목록으로                        [수정] [삭제]        │
├──────────────────────┬─────────────────────────────────┤
│                      │  날짜:    [2025-04-10      ]     │
│   영수증 이미지       │  상호명:  [이마트 강남점   ]     │
│   (썸네일)           │  카테고리:[식료품         ▼]     │
│   클릭 → 확대 모달   │                                  │
│                      │  항목 목록                       │
│                      │  ┌──────┬────┬────────┬──────┐  │
│                      │  │ 상품명│수량│  단가  │ 소계 │  │
│                      │  ├──────┼────┼────────┼──────┤  │
│                      │  │ 우유  │ 2 │ 3,200 │6,400 │  │
│                      │  │ 식빵  │ 1 │ 2,500 │2,500 │  │
│                      │  └──────┴────┴────────┴──────┘  │
│                      │  [+ 항목 추가]    합계: ₩8,900   │
└──────────────────────┴─────────────────────────────────┘
```

#### 화면 5. 통계 분석 (`/stats`)

```
┌────────────────────────────────────────────────────────┐
│  통계 분석                                              │
│  기간: [2025-01-01] ~ [2025-04-13]  [조회]             │
├────────────────────────────────────────────────────────┤
│                                                        │
│   월별 지출 합계 (BarChart)              총 ₩XXX,XXX   │
│   ████ ████ ████ ████ ████ ████                        │
│    1월  2월  3월  4월  5월  6월                        │
│                                                        │
├──────────────────────┬─────────────────────────────────┤
│                      │                                  │
│  카테고리별 PieChart  │  일별 추이 LineChart             │
│                      │  (선택 월 기준)                  │
│                      │                                  │
└──────────────────────┴─────────────────────────────────┘
```

---

### 8.9 반응형 디자인 기준

| 브레이크포인트 | 해상도 | 주요 변경사항 |
|--------------|--------|--------------|
| `sm` | ≥ 640px | 카드 2열 그리드 |
| `md` | ≥ 768px | Sidebar 아이콘 표시, 차트 2열 배치 |
| `lg` | ≥ 1024px | Sidebar 전체 표시, 대시보드 4열 SummaryCard |
| `xl` | ≥ 1280px | 최대 콘텐츠 너비 `max-w-7xl` 제한 |

- 모바일(< 640px): 단일 컬럼, 하단 탭 네비게이션, 테이블 → 카드 리스트로 전환

---

## 9. 기술 스택 (Tech Stack)

### 9.1 백엔드

| 기술 | 버전 | 역할 |
|------|------|------|
| Python | 3.13 | 런타임 (3.14는 tokenizers 휠 미지원으로 비권장) |
| FastAPI | 0.135.3 | REST API 서버, 자동 Swagger 문서화 |
| openai SDK | 1.x | Upstage API 호출 (OpenAI 호환 인터페이스) |
| requests | 2.x | Document Parse API HTTP 직접 호출 |
| **Upstage Document Parse** | - | Step 1: 이미지/PDF → 텍스트 추출 (`/v1/document-parse`) |
| **Upstage solar-pro3** | - | Step 2: OCR 텍스트 → 구조화 JSON 변환 (※ solar-pro2 지원 종료) |
| SQLAlchemy | 2.0.49 | ORM (SQL Injection 방지) |
| SQLite | 내장 | 데이터 저장소 |
| python-multipart | 0.0.26 | 파일 업로드 처리 |
| python-dotenv | 1.2.2 | 환경변수 관리 |
| aiofiles | 25.1.0 | 비동기 파일 I/O |

### 9.2 프론트엔드

| 기술 | 버전 | 역할 |
|------|------|------|
| ReactJS | 18+ | UI 컴포넌트 |
| Vite | 5+ | 빌드 도구, HMR |
| TailwindCSS | 3+ | 유틸리티 CSS 스타일링 |
| Recharts | 2+ | 통계 차트 시각화 |
| Axios | 1.6+ | HTTP 클라이언트 |
| React Router | 6+ | 클라이언트 라우팅 |

### 9.3 인프라 및 배포

| 기술 | 역할 |
|------|------|
| Git | 버전 관리 |
| GitHub | 원격 저장소, PR 기반 협업 |
| Vercel | 프론트엔드 CI/CD 자동 배포, 글로벌 CDN |

---

## 10. 프로젝트 구조 (Project Structure)

### 10.1 전체 디렉토리 구조

```
claude_upstage_ocr/                     # 프로젝트 루트
├── backend/                            # FastAPI 백엔드
├── frontend/                           # React 프론트엔드
├── docs/                               # 문서 (PRD, 개요서 등)
├── .gitignore
└── README.md
```

---

### 10.2 백엔드 구조 (`backend/`)

```
backend/
├── main.py                             # FastAPI 앱 진입점, CORS 설정
├── database.py                         # SQLAlchemy 엔진 및 세션 설정
├── requirements.txt                    # Python 패키지 의존성
├── .env                                # 환경변수 (UPSTAGE_API_KEY 등)
│
├── models/                             # SQLAlchemy ORM 모델
│   ├── __init__.py
│   └── receipt.py                      # Receipt, ReceiptItem 테이블 정의
│
├── schemas/                            # Pydantic 요청/응답 스키마
│   ├── __init__.py
│   └── receipt.py                      # ReceiptCreate, ReceiptResponse 등
│
├── routers/                            # FastAPI 라우터 (엔드포인트 분리)
│   ├── __init__.py
│   ├── receipts.py                     # /api/receipts/* 엔드포인트
│   ├── stats.py                        # /api/stats/* 엔드포인트
│   └── categories.py                   # /api/categories 엔드포인트
│
├── services/                           # 비즈니스 로직 계층
│   ├── __init__.py
│   ├── ocr_service.py                  # Upstage Vision LLM OCR 처리
│   └── stats_service.py                # 지출 통계 집계 로직
│
├── utils/                              # 공통 유틸리티
│   ├── __init__.py
│   └── file_handler.py                 # 파일 저장·삭제, UUID 파일명 생성
│
└── uploads/                            # 업로드 영수증 이미지 저장 경로
```

**레이어 역할:**

| 레이어 | 디렉토리 | 역할 |
|--------|----------|------|
| Presentation | `routers/` | HTTP 요청 수신, 응답 반환 |
| Business Logic | `services/` | OCR 호출, 통계 집계 |
| Data Access | `models/` + `database.py` | ORM 모델, DB 세션 |
| Validation | `schemas/` | 입력/출력 데이터 검증 (Pydantic) |

---

### 10.3 프론트엔드 구조 (`frontend/`)

```
frontend/
├── index.html                          # Vite HTML 진입점
├── package.json                        # npm 의존성
├── vite.config.js                      # Vite 빌드 설정, 프록시 설정
├── tailwind.config.js                  # TailwindCSS 설정
├── .env                                # VITE_API_BASE_URL 등 환경변수
│
├── public/                             # 정적 파일 (favicon 등)
│
└── src/
    ├── main.jsx                        # React 앱 진입점
    ├── App.jsx                         # 라우터 설정 (React Router)
    │
    ├── api/                            # Axios 기반 API 호출 모듈
    │   ├── client.js                   # Axios 인스턴스 (baseURL, 인터셉터)
    │   ├── receipts.js                 # 영수증 CRUD API 함수
    │   └── stats.js                    # 통계 API 함수
    │
    ├── pages/                          # 페이지 단위 컴포넌트 (Route 대응)
    │   ├── Dashboard.jsx               # / — 메인 대시보드
    │   ├── Upload.jsx                  # /upload — 영수증 업로드
    │   ├── ReceiptList.jsx             # /receipts — 지출 내역 목록
    │   ├── ReceiptDetail.jsx           # /receipts/:id — 상세/수정
    │   └── Stats.jsx                   # /stats — 통계 분석
    │
    ├── components/                     # 재사용 가능한 UI 컴포넌트
    │   ├── common/                     # 공통 레이아웃 컴포넌트
    │   │   ├── Header.jsx
    │   │   ├── Sidebar.jsx
    │   │   └── Pagination.jsx
    │   ├── charts/                     # Recharts 기반 차트 컴포넌트
    │   │   ├── MonthlyBarChart.jsx
    │   │   ├── CategoryPieChart.jsx
    │   │   └── DailyLineChart.jsx
    │   └── receipt/                    # 영수증 관련 컴포넌트
    │       ├── FileDropzone.jsx        # 드래그앤드롭 업로드 영역
    │       ├── ReceiptTable.jsx        # 지출 내역 테이블
    │       ├── ReceiptForm.jsx         # 영수증 정보 편집 폼
    │       └── ImageViewer.jsx         # 원본 이미지 확대 모달
    │
    └── hooks/                          # 커스텀 React Hooks
        ├── useReceipts.js              # 영수증 데이터 CRUD 훅
        └── useStats.js                 # 통계 데이터 조회 훅
```

---

### 10.4 데이터 흐름 (계층별 처리)

```
[Browser]
    │  사용자 액션 (파일 선택, 버튼 클릭)
    ▼
[pages/]  →  [hooks/]  →  [api/]
    │             │            │  Axios HTTP 요청
    │             │            ▼
    │             │       [routers/]         ← FastAPI 엔드포인트
    │             │            │
    │             │       [services/]        ← OCR 호출 / 통계 집계
    │             │            │
    │             │       [models/] + DB     ← SQLite 저장/조회
    │             │            │
    │             └────────────┘  JSON 응답
    │
[components/]  ← 렌더링
```

---

### 10.5 환경변수 명세

**백엔드 (`backend/.env`):**

| 키 | 예시값 | 설명 |
|----|--------|------|
| `UPSTAGE_API_KEY` | `up-xxxx...` | Upstage API 인증 키 |
| `DATABASE_URL` | `sqlite:///./receipts.db` | SQLite DB 경로 |
| `UPLOAD_DIR` | `./uploads` | 이미지 저장 디렉토리 |
| `MAX_UPLOAD_SIZE` | `10485760` | 최대 업로드 크기 (10MB) |

**프론트엔드 (`frontend/.env`):**

| 키 | 예시값 | 설명 |
|----|--------|------|
| `VITE_API_BASE_URL` | `http://localhost:8000` | 백엔드 API 기본 URL |

---

## 11. 개발 일정 (Milestones)

### 11.1 개발 우선순위 기준

기능 우선순위는 **사용자 가치(Impact) × 개발 복잡도(Effort)** 기반으로 아래 4단계로 분류합니다.

| 등급 | 기호 | 기준 | 설명 |
|------|------|------|------|
| Critical | `🔴 P0` | Must Have | 없으면 서비스 자체가 불가. 핵심 플로우 |
| High | `🟠 P1` | Should Have | 주요 사용자 가치. 첫 릴리즈 필수 |
| Medium | `🟡 P2` | Could Have | 있으면 좋지만 없어도 동작 가능 |
| Low | `🟢 P3` | Won't Have (v1) | v1에서 제외, 향후 버전에서 검토 |

---

### 11.2 기능별 개발 우선순위

| 기능 | 우선순위 | 근거 |
|------|---------|------|
| 영수증 파일 업로드 (JPG/PNG/PDF) | 🔴 P0 | 서비스 핵심 진입점 |
| Upstage OCR 연동 및 JSON 추출 | 🔴 P0 | AI 자동화의 핵심 가치 |
| SQLite DB 저장 (receipts + items) | 🔴 P0 | 데이터 영속성 없으면 무의미 |
| 지출 내역 목록 조회 | 🔴 P0 | 기록된 데이터 확인 기본 기능 |
| AI 추출 결과 수동 수정 | 🟠 P1 | OCR 오인식 대응 필수 안전망 |
| 날짜·카테고리 필터 및 검색 | 🟠 P1 | 데이터가 쌓일수록 필수화 |
| 월별·카테고리별 통계 차트 | 🟠 P1 | 소비 패턴 분석 — 핵심 사용자 가치 |
| 영수증 원본 이미지 뷰어 | 🟡 P2 | 검증 편의성 향상, 없어도 동작 가능 |
| 페이지네이션 | 🟡 P2 | 초기 데이터 소량이면 한 페이지로 충분 |
| 일별 지출 추이 LineChart | 🟡 P2 | BarChart/PieChart 이후 추가 |
| 영수증 삭제 기능 | 🟡 P2 | 잘못 등록 시 제거 필요, 초기엔 빈도 낮음 |
| 드래그앤드롭 업로드 | 🟢 P3 | 파일 선택 버튼으로 대체 가능 |
| Excel/CSV 내보내기 | 🟢 P3 | v1.2 이후 검토 |

---

### 11.3 주차별 세부 일정

#### Phase 1 — 환경 세팅 (1주차)

**목표:** 개발 기반 구축 및 설계 확정

| Day | 작업 | 담당 영역 | 우선순위 |
|-----|------|-----------|---------|
| Day | 작업 | 담당 영역 | 우선순위 | 상태 |
|-----|------|-----------|---------|------|
| Day 1 | Git 저장소 초기화, 브랜치 전략 설정 (main/develop) | 공통 | 🔴 P0 | ✅ 완료 |
| Day 1 | `backend/`, `frontend/` 디렉토리 구조 생성 | 공통 | 🔴 P0 | ✅ 완료 |
| Day 2 | Python 가상환경 설정, FastAPI 프로젝트 초기화 | BE | 🔴 P0 | ✅ 완료 |
| Day 2 | React + Vite + TailwindCSS 프로젝트 초기화 | FE | 🔴 P0 | ✅ 완료 |
| Day 3 | SQLite DB 스키마 설계 확정 (`receipts`, `receipt_items`) | BE | 🔴 P0 | ✅ 완료 |
| Day 3 | SQLAlchemy 모델 및 초기 마이그레이션 작성 (`init_db.py`) | BE | 🔴 P0 | ✅ 완료 |
| Day 4 | Upstage API Key 발급 및 연동 테스트 | BE | 🔴 P0 | ✅ 완료 |
| Day 4 | `.env` 환경변수 구조 확정, `.gitignore` 설정 | 공통 | 🔴 P0 | ✅ 완료 |
| Day 5 | API 명세 최종 확정, Swagger 자동 문서 확인 | BE | 🟠 P1 | ✅ 완료 |
| Day 5 | React Router 설치 및 기본 페이지 라우팅 구성 | FE | 🟠 P1 | ✅ 완료 |

**완료 기준:** FastAPI `/docs` 접근 가능, React 앱 로컬 실행 확인

#### Day 5 구현 완료 내역 (2026-04-13)

**BE — FastAPI Swagger 문서 검증**
- 엔드포인트 7개 전체 `/openapi.json` 정상 노출 확인
- `/health`, `/api/receipts/*`, `/api/stats/summary`, `/api/categories`

**FE — React Router + 공통 레이아웃 + 5개 페이지 셸**

| 파일 | 내용 |
|------|------|
| `components/common/Sidebar.jsx` | 데스크탑(w-56) / 태블릿 아이콘(w-16) / 모바일 하단 탭 반응형 |
| `App.jsx` | Header + Sidebar + main 3단 레이아웃, max-w-[1280px] |
| `pages/Dashboard.jsx` | SummaryCard ×4, 차트 플레이스홀더, 최근 내역 빈 상태 |
| `pages/Upload.jsx` | 드롭존 UI 셸, 결과 미리보기 영역 |
| `pages/ReceiptList.jsx` | 필터바(기간·카테고리·검색), 테이블 구조, 페이지네이션 자리 |
| `pages/ReceiptDetail.jsx` | 이미지 영역, 날짜·상호명·카테고리 폼, 항목 테이블 |
| `pages/Stats.jsx` | DateRangePicker, BarChart·PieChart·LineChart 플레이스홀더 |

```
✓ Vite 프로덕션 빌드 성공 (31 modules, 732ms)
✓ React Router 5개 라우트 정상 동작 확인
```

---

#### Day 4 구현 완료 내역 (2026-04-13)

**`backend/test_ocr.py`** — Upstage API 2단계 파이프라인 연동 검증

```bash
python test_ocr.py                             # 기본: 이마트 영수증
python test_ocr.py ../images/02_starbucks.png  # 특정 이미지 지정
```

- **Step 1**: Document Parse API (`/v1/document-parse`) → 이미지에서 텍스트 추출
- **Step 2**: `solar-pro3` (chat completions) → OCR 텍스트를 구조화된 JSON으로 변환
- ※ `information-extract` 모델 지원 종료 확인 → 2단계 파이프라인으로 대체
- ※ `solar-pro` 모델 지원 종료 확인 → `solar-pro2`로 교체 후, `solar-pro2` 지원 종료로 `solar-pro3`으로 재교체
- ※ Document Digitization API (`/document-digitization`) 지원 종료 → `/document-parse`로 마이그레이션 (2026-04)
- ※ 신규 응답 형식: `{"content": {"text": "...", "markdown": "..."}}` (구: `{"pages": [...]}`) — 폴백 파싱 유지
- 이마트 영수증 테스트 결과: 17개 상품, 합계 523,330원 정상 추출

---

#### Day 3 구현 완료 내역 (2026-04-13)

**`backend/init_db.py`** — DB 초기화 및 개발용 시드 스크립트

```bash
python init_db.py           # 테이블만 생성
python init_db.py --seed    # 테이블 + 샘플 데이터 15개 삽입
python init_db.py --reset   # 초기화 후 재삽입
```

- `create_all()` 호출로 `receipts`, `receipt_items` 테이블 자동 생성
- 최근 3개월 분산 샘플 데이터 15개 (총 358,300원) 삽입
- 카테고리: 쇼핑·식료품·문화/여가·외식·의료/건강·교통 6종 포함
- `GET /api/stats/summary` 월별·카테고리별 집계 정상 동작 확인

---

#### Phase 2 — 백엔드 MVP (2주차)

**목표:** 핵심 API 전체 동작

| Day | 작업 | 담당 영역 | 우선순위 | 상태 |
|-----|------|-----------|---------|------|
| Day 6 | `POST /api/receipts/upload` — 파일 수신 및 저장 | BE | 🔴 P0 | ✅ 완료 |
| Day 6 | 파일 유효성 검사 (MIME 타입, 크기 10MB 제한) | BE | 🔴 P0 | ✅ 완료 |
| Day 7 | `ocr_service.py` — Upstage Vision LLM 호출 구현 | BE | 🔴 P0 | ✅ 완료 |
| Day 7 | OCR 결과 JSON 파싱 및 DB 저장 로직 | BE | 🔴 P0 | ✅ 완료 |
| Day 8 | `GET /api/receipts` — 목록 조회 (필터·페이지네이션) | BE | 🔴 P0 | ✅ 완료 |
| Day 8 | `GET /api/receipts/{id}` — 상세 조회 (items 포함) | BE | 🔴 P0 | ✅ 완료 |
| Day 9 | `PUT /api/receipts/{id}` — 수정 API | BE | 🟠 P1 | ✅ 완료 |
| Day 9 | `DELETE /api/receipts/{id}` — 삭제 API (CASCADE) | BE | 🟡 P2 | ✅ 완료 |
| Day 10 | `GET /api/stats/summary` — 통계 집계 API | BE | 🟠 P1 | ✅ 완료 |
| Day 10 | `GET /api/categories` — 카테고리 목록 API | BE | 🟠 P1 | ✅ 완료 |
| Day 10 | CORS 설정, 에러 핸들러 공통 등록 | BE | 🟠 P1 | ✅ 완료 |

**완료 기준:** Postman/Swagger로 전 엔드포인트 정상 응답 확인

#### Phase 2 구현 완료 내역 (2026-04-13)

| 파일 | 구현 내용 |
|------|----------|
| `routers/receipts.py` | 업로드·목록·상세·수정·삭제 5개 엔드포인트 |
| `routers/stats.py` | `GET /api/stats/summary` — 월별·카테고리별 집계 |
| `routers/categories.py` | `GET /api/categories` — 8개 카테고리 고정 목록 |
| `services/ocr_service.py` | Document Parse API → solar-pro3 2단계 파이프라인, Mock 모드 |
| `services/stats_service.py` | 월별·카테고리별·합계 Python 집계 로직 |
| `utils/file_handler.py` | UUID 파일명, MIME+확장자 이중 검증, 10MB 제한 |
| `schemas/receipt.py` | Pydantic 요청/응답 스키마 전체 |
| `main.py` | CORS 미들웨어, 전역 예외 핸들러, lifespan DB 초기화 |

---

#### Phase 3 — 프론트엔드 MVP (3주차)

**목표:** 핵심 사용자 플로우 화면 구현

| Day | 작업 | 담당 영역 | 우선순위 | 상태 |
|-----|------|-----------|---------|------|
| Day 11 | 공통 레이아웃 구성 (Header, Sidebar, 반응형) | FE | 🟠 P1 | ✅ 완료 |
| Day 11 | `api/client.js` Axios 인스턴스 설정 (baseURL, 인터셉터) | FE | 🔴 P0 | ✅ 완료 |
| Day 12 | 영수증 업로드 화면 (`/upload`) — 파일 선택 UI | FE | 🔴 P0 | ✅ 완료 |
| Day 12 | 업로드 API 연동, 로딩 스피너, 에러 Toast | FE | 🔴 P0 | ✅ 완료 |
| Day 13 | OCR 분석 결과 미리보기 화면 구현 | FE | 🔴 P0 | ✅ 완료 |
| Day 13 | 지출 내역 목록 화면 (`/receipts`) — 테이블 구현 | FE | 🔴 P0 | ✅ 완료 |
| Day 14 | 필터바 (기간·카테고리·키워드 검색 + 400ms 디바운스) | FE | 🟠 P1 | ✅ 완료 |
| Day 14 | 지출 상세/수정 화면 (`/receipts/:id`) — 폼 구현 | FE | 🟠 P1 | ✅ 완료 |
| Day 15 | 항목 추가·삭제, 합계 자동 재계산 인터랙션 | FE | 🟠 P1 | ✅ 완료 |
| Day 15 | 영수증 원본 이미지 썸네일 및 확대 모달 | FE | 🟡 P2 | ⏳ Phase 5로 이월 |

**완료 기준:** 업로드 → OCR → 수정 → 저장 전체 플로우 브라우저에서 동작 확인

#### Phase 3 구현 완료 내역 (2026-04-13)

| 파일 | 구현 내용 |
|------|----------|
| `components/common/Sidebar.jsx` | 데스크탑(w-56) / 태블릿 아이콘(w-16) / 모바일 하단 탭 3단 반응형 |
| `api/client.js` | Axios 인스턴스, 공통 에러 메시지 인터셉터 |
| `api/receipts.js` | upload / getReceipts / getReceipt / updateReceipt / deleteReceipt |
| `api/stats.js` | getStatsSummary / getCategories |
| `pages/Upload.jsx` | 드래그&드롭, 클라이언트 사이드 파일 검증, 업로드 API 연동, OCR 결과 미리보기 패널, Toast |
| `pages/ReceiptList.jsx` | API 데이터 바인딩, 기간·카테고리·키워드 필터(400ms 디바운스), 페이지네이션, 삭제 확인 다이얼로그 |
| `pages/ReceiptDetail.jsx` | 영수증 조회/수정/삭제, 항목 추가·삭제, 합계 자동 계산, Toast, 삭제 확인 다이얼로그 |

---

#### Phase 4 — 통계 및 연동 (4주차)

**목표:** 통계 시각화 완성 및 전체 기능 통합

| Day | 작업 | 담당 영역 | 우선순위 |
|-----|------|-----------|---------|
| Day 16 | 메인 대시보드 (`/`) — SummaryCard 4종 구현 | FE | 🟠 P1 | ✅ 완료 |
| Day 16 | `MonthlyBarChart` — 최근 6개월 막대 차트 | FE | 🟠 P1 | ✅ 완료 |
| Day 17 | `CategoryPieChart` — 카테고리별 파이 차트 | FE | 🟠 P1 | ✅ 완료 |
| Day 17 | `DailyLineChart` — 일별 지출 추이 선 그래프 | FE | 🟡 P2 | ✅ 완료 |
| Day 18 | 통계 분석 화면 (`/stats`) — DateRangePicker 연동 | FE | 🟠 P1 | ✅ 완료 |
| Day 18 | 백-프론트 전체 API 연동 검증 및 데이터 바인딩 수정 | 공통 | 🔴 P0 | ✅ 완료 |
| Day 19 | 삭제 확인 다이얼로그, 빈 상태 화면 (Empty State) | FE | 🟡 P2 | ✅ 완료 |
| Day 19 | 페이지네이션 컴포넌트 연동 | FE | 🟡 P2 | ✅ 완료 |
| Day 20 | 모바일 반응형 레이아웃 검증 및 수정 | FE | 🟠 P1 | ✅ 완료 |
| Day 20 | 전반적인 UX 개선 (로딩·에러·성공 상태 일관성) | FE | 🟠 P1 | ✅ 완료 |

**완료 기준:** 5개 전체 화면 정상 동작, 차트 데이터 정확성 검증

#### Phase 4 구현 완료 내역 (2026-04-13)

| 파일 | 구현 내용 |
|------|----------|
| `services/stats_service.py` | `daily` 일별 집계 추가 → `/api/stats/summary` 응답에 포함 |
| `pages/Dashboard.jsx` | SummaryCard 4종 API 연동(이번달 지출·최다 카테고리·6개월 영수증수·월평균), MonthlyBarChart, CategoryPieChart(도넛), 최근 5건 영수증 목록 |
| `pages/Stats.jsx` | DateRangePicker → 조회 버튼 연동, MonthlyBarChart(Y축 만단위), CategoryPieChart(도넛+범례), DailyLineChart |

**Recharts v3.8.1 적용 패턴:**
- `ResponsiveContainer` + `BarChart` / `PieChart` / `LineChart`
- `Pie` 내부 `Cell` 컴포넌트로 카테고리별 색상 지정
- 커스텀 `Tooltip` (`content` prop) — 한국어 금액 포맷 (`₩x,xxx`)
- `YAxis` 틱: `만 단위` 포맷터 (`v / 10000`)
- 로딩 스피너 / 빈 상태 컴포넌트 일관 적용

---

#### Phase 5 — QA 및 배포 (5주차)

**목표:** 안정화 및 운영 배포

| Day | 작업 | 담당 영역 | 우선순위 |
|-----|------|-----------|---------|
| Day 21 | 통합 테스트 — 핵심 플로우 시나리오 10건 실행 | 공통 | 🔴 P0 |
| Day 21 | OCR 인식률 검증 (샘플 영수증 20건 테스트) | BE | 🔴 P0 |
| Day 22 | 경계값 테스트 (파일 크기 초과, 잘못된 포맷 등) | 공통 | 🟠 P1 |
| Day 22 | 크로스 브라우저 테스트 (Chrome, Safari, Edge) | FE | 🟠 P1 |
| Day 23 | 발견된 버그 수정 및 재검증 | 공통 | 🔴 P0 |
| Day 23 | Vercel 프로젝트 연동 및 환경변수 설정 | 공통 | 🔴 P0 |
| Day 24 | `main` 브랜치 배포, Preview URL 검증 | 공통 | 🔴 P0 |
| Day 24 | `UPSTAGE_API_KEY` Vercel Dashboard 등록 확인 | 공통 | 🔴 P0 |
| Day 25 | README.md 작성 (설치·실행·배포 가이드) | 공통 | 🟠 P1 |
| Day 25 | 최종 검수 및 v1.0.0 태그 생성 | 공통 | 🟠 P1 |

**완료 기준:** Vercel 운영 URL 접속 정상, 핵심 플로우 무결함 확인

---

### 11.4 전체 일정 요약

```
Week 1       Week 2       Week 3       Week 4       Week 5
[환경 세팅] → [백엔드 MVP] → [FE MVP  ] → [통계·연동] → [QA·배포 ]
 D1 ~ D5      D6 ~ D10     D11 ~ D15    D16 ~ D20    D21 ~ D25

🔴 P0 작업 ████████████████████████████████████████████████
🟠 P1 작업      ████████████████████████████████████████
🟡 P2 작업               ████████████████████████
```

| 마일스톤 | 목표일 | 완료 기준 |
|----------|--------|-----------|
| M1. 개발환경 준비 완료 | Day 5 | FastAPI·React 로컬 실행 |
| M2. 백엔드 API 완성 | Day 10 | 전 엔드포인트 Swagger 검증 |
| M3. 프론트엔드 MVP | Day 15 | 업로드→저장 전체 플로우 동작 |
| M4. 통계·통합 완성 | Day 20 | 5개 화면 전체 동작 |
| M5. 운영 배포 | Day 25 | Vercel URL 정상 접속 |

---

## 12. 리스크 관리 (Risk Management)

| 리스크 | 발생 가능성 | 영향도 | 대응 방안 |
|--------|------------|--------|-----------|
| Upstage API OCR 인식률 저조 | 중 | 높음 | 수동 수정 UI 필수 제공, 프롬프트 최적화 |
| 이미지 품질 불량 (흐림·역광) | 높음 | 중 | 업로드 전 해상도/품질 가이드 안내 |
| API 응답 지연 (10초 초과) | 중 | 중 | 타임아웃 설정 + 진행 상태 표시 |
| Upstage API 비용 초과 | 낮음 | 중 | 요청 수 모니터링, 중복 업로드 방지 |
| SQLite 동시접속 한계 | 낮음 | 낮음 | v1.0은 단일 사용자 가정, v2에서 PostgreSQL 전환 |

---

## 13. 향후 확장 로드맵 (Future Roadmap)

| 버전 | 주요 기능 |
|------|-----------|
| v1.1 | AI 카테고리 자동 분류 (LLM 기반 태깅) |
| v1.2 | Excel/CSV 내보내기, 월별 예산 설정 및 초과 알림 |
| v2.0 | JWT 기반 다중 사용자 지원, PostgreSQL 전환, AI 소비 리포트 |
| v3.0 | 모바일 앱 (PWA / React Native), 은행 API 연동 |

---

*AI 영수증 지출 관리 시스템 PRD v1.5.0 — 2026-04-13*
