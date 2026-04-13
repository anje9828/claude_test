# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

AI 영수증 지출 관리 시스템 — 영수증 이미지(JPG/PNG/PDF)를 업로드하면 Upstage Vision LLM이 OCR로 내용을 추출하고, FastAPI 백엔드가 SQLite에 저장하며, React 프론트엔드에서 지출 통계를 시각화한다.

> 현재 상태: **기획 단계** (코드 미구현). 설계 문서: `docs/PRD_AI_영수증_지출관리.md`

---

## 예정 디렉토리 구조

```
claude_upstage_ocr/
├── backend/
│   ├── main.py            # FastAPI 앱 진입점
│   ├── database.py        # SQLAlchemy 엔진·세션
│   ├── models/            # ORM 모델 (Receipt, ReceiptItem)
│   ├── schemas/           # Pydantic 요청/응답 스키마
│   ├── routers/           # 엔드포인트 모듈 (receipts, stats, categories)
│   ├── services/          # 비즈니스 로직 (ocr_service, stats_service)
│   ├── utils/             # 파일 핸들러 (UUID 파일명, 저장·삭제)
│   ├── uploads/           # 업로드 이미지 저장 경로
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/           # Axios 인스턴스 + API 함수 (receipts.js, stats.js)
│   │   ├── pages/         # Route 대응 페이지 컴포넌트
│   │   ├── components/    # 재사용 UI (common/, charts/, receipt/)
│   │   └── hooks/         # 커스텀 훅 (useReceipts, useStats)
│   ├── vite.config.js
│   └── tailwind.config.js
├── images/                # OCR 테스트용 샘플 영수증 (현재 존재)
└── docs/                  # PRD 및 기획 문서
```

---

## 개발 환경 설정 및 실행 명령

> 아래 명령은 `backend/`, `frontend/` 디렉토리 생성 후 적용됩니다.

### 백엔드 (FastAPI)

```bash
cd backend
py -3.13 -m venv venv            # Python 3.13 필수 (3.14는 tokenizers 휠 미지원)
venv\Scripts\activate            # Windows CMD
pip install --prefer-binary -r requirements.txt
uvicorn main:app --reload
```

- API 문서: `http://localhost:8000/docs` (Swagger UI 자동 생성)
- 환경변수: `backend/.env` 파일에 `UPSTAGE_API_KEY`, `DATABASE_URL` 설정 필요

### 프론트엔드 (React + Vite)

```bash
cd frontend
npm install
npm run dev       # 개발 서버 (localhost:5173)
npm run build     # Vercel 배포용 빌드
npm run preview   # 빌드 결과 로컬 확인
```

- 환경변수: `frontend/.env`에 `VITE_API_BASE_URL=http://localhost:8000` 설정

---

## 아키텍처 핵심 설계

### 데이터 흐름

```
Browser → [pages/hooks/api] → FastAPI routers → services → SQLite
                                     ↑
                              Upstage Vision LLM (OCR)
```

- **백엔드 레이어**: `routers/`(HTTP) → `services/`(비즈니스 로직) → `models/`(DB) 단방향 의존
- **프론트엔드 레이어**: `pages/` → `hooks/` → `api/` → `components/` 단방향 의존
- CORS는 `main.py`에서 전역 설정, 프론트엔드 Axios는 `api/client.js`에서 중앙 관리

### OCR 파이프라인 (`services/ocr_service.py`)

업로드 파일 → MIME/크기 검증 → UUID 파일명 저장 → Upstage Vision LLM 호출 → JSON 파싱 → `receipts` + `receipt_items` 테이블 저장

OCR 출력 JSON 스펙:
```json
{
  "date": "YYYY-MM-DD",
  "store_name": "string",
  "items": [{ "name": "string", "quantity": 1, "price": 0 }],
  "total": 0,
  "category": "string"
}
```

### DB 스키마 요약

- `receipts`: id, store_name, date, total_amount, category, image_path, raw_json, created_at
- `receipt_items`: id, receipt_id (FK → receipts.id ON DELETE CASCADE), item_name, quantity, unit_price, total_price
- ORM: SQLAlchemy 2.0, SQL Injection 방지를 위해 raw query 사용 금지

### API 엔드포인트

| Method | URL | 설명 |
|--------|-----|------|
| POST | `/api/receipts/upload` | 파일 업로드 + OCR 분석 + DB 저장 |
| GET | `/api/receipts` | 목록 조회 (page, limit, category, start_date, end_date, keyword) |
| GET | `/api/receipts/{id}` | 상세 조회 (items 포함) |
| PUT | `/api/receipts/{id}` | 수동 수정 |
| DELETE | `/api/receipts/{id}` | 삭제 |
| GET | `/api/stats/summary` | 월별/카테고리별 집계 |
| GET | `/api/categories` | 카테고리 목록 |

공통 응답 형식: `{ "success": bool, "data": {}, "message": "string" }`

---

## 파일 업로드 제약

- 허용 포맷: JPG, PNG, PDF (MIME 타입 + 확장자 이중 검증)
- 최대 크기: 10MB (`MAX_UPLOAD_SIZE=10485760`)
- 저장 경로: `backend/uploads/` (파일명은 UUID로 재생성하여 경로 순회 방지)

---

## 테스트용 샘플 영수증

`images/` 디렉토리에 OCR 검증용 영수증 이미지가 있습니다:

| 파일 | 업종 |
|------|------|
| `01_emart.png` | 대형마트 (식료품) |
| `02_starbucks.png`, `02_1_starbucks.jpg`, `02_2_starbucks.jpg` | 카페 (외식) |
| `03_cu.jpg`, `03_lotte_depart.png` | 편의점, 백화점 |
| `04_lotteria.png` | 패스트푸드 (외식) |
| `05_ikea.png`, `06_uniqlo.png` | 쇼핑 |
| `07_cgv.png`, `08_megabox.png` | 문화/여가 |
| `09_medical.png`, `10_medical.png` | 의료/건강 |
| `11_taxi.png` | 교통 |
| `GS25편의점_영수증.pdf` | PDF 포맷 테스트 |

---

## 브랜치 전략

| 브랜치 | 역할 |
|--------|------|
| `main` | Vercel 자동 배포 트리거 |
| `develop` | 기능 브랜치 통합 후 테스트 |
| `feature/*` | 기능 단위 개발 (예: `feature/receipt-upload`) |
| `hotfix/*` | 운영 긴급 수정 |

---

## 환경변수

**`backend/.env`** (절대 커밋 금지):
```
UPSTAGE_API_KEY=up-xxxx...
DATABASE_URL=sqlite:///./receipts.db
UPLOAD_DIR=./uploads
MAX_UPLOAD_SIZE=10485760
```

**`frontend/.env`** (절대 커밋 금지):
```
VITE_API_BASE_URL=http://localhost:8000
```
