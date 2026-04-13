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

# CORS 설정 — 개발 환경 (프론트엔드 Vite dev server)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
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
