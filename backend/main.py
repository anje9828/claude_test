import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager

from database import engine, Base
from routers import receipts, stats, categories


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 앱 시작 시 테이블 자동 생성
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="AI 영수증 지출 관리 API",
    description="Upstage Vision LLM 기반 영수증 OCR 및 지출 관리 REST API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS 설정
# 로컬: CORS_ORIGINS 미설정 시 localhost 기본값
# Vercel: 프론트·백이 동일 도메인이므로 CORS 불필요 → 환경변수로 추가 도메인 허용
_raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000")
CORS_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 라우터 등록
app.include_router(receipts.router)
app.include_router(stats.router)
app.include_router(categories.router)


# 전역 예외 핸들러
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": {"code": "INTERNAL_ERROR", "message": "서버 내부 오류가 발생했습니다."},
        },
    )


@app.get("/health", tags=["health"])
def health_check():
    return {"status": "ok", "service": "AI 영수증 지출 관리 API"}
