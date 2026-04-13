from pydantic import BaseModel, field_validator
from datetime import date, datetime
from typing import Optional


# ── 항목 스키마 ─────────────────────────────────────────
class ReceiptItemCreate(BaseModel):
    item_name: str
    quantity: int = 1
    unit_price: float
    total_price: float


class ReceiptItemResponse(ReceiptItemCreate):
    id: int
    receipt_id: int

    model_config = {"from_attributes": True}


# ── 영수증 스키마 ─────────────────────────────────────────
class ReceiptCreate(BaseModel):
    store_name: str
    date: date
    total_amount: float
    category: Optional[str] = None
    items: list[ReceiptItemCreate] = []


class ReceiptUpdate(BaseModel):
    store_name: Optional[str] = None
    date: Optional[date] = None
    total_amount: Optional[float] = None
    category: Optional[str] = None
    items: Optional[list[ReceiptItemCreate]] = None


class ReceiptResponse(BaseModel):
    id: int
    store_name: str
    date: date
    total_amount: float
    category: Optional[str]
    image_path: Optional[str]
    created_at: datetime
    items: list[ReceiptItemResponse] = []

    model_config = {"from_attributes": True}


class ReceiptListResponse(BaseModel):
    items: list[ReceiptResponse]
    total: int
    page: int
    limit: int
    total_pages: int


# ── OCR 관련 스키마 ───────────────────────────────────────
class OCRItem(BaseModel):
    name: str
    quantity: int = 1
    price: float


class OCRResult(BaseModel):
    date: date
    store_name: str
    items: list[OCRItem]
    total: float
    category: Optional[str] = None


class UploadResponse(BaseModel):
    success: bool
    receipt_id: int
    ocr_result: OCRResult
    message: str = "영수증 분석이 완료되었습니다."


# ── 통계 스키마 ───────────────────────────────────────────
class MonthlyStats(BaseModel):
    month: str          # "YYYY-MM"
    total_amount: float


class CategoryStats(BaseModel):
    category: str
    total_amount: float
    percentage: float


class StatsSummaryResponse(BaseModel):
    monthly: list[MonthlyStats]
    by_category: list[CategoryStats]
    total_amount: float
    receipt_count: int


# ── 공통 응답 스키마 ──────────────────────────────────────
class SuccessResponse(BaseModel):
    success: bool = True
    message: str


class ErrorResponse(BaseModel):
    success: bool = False
    error: dict  # {"code": str, "message": str}
