from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from datetime import date
from database import get_db
from services.stats_service import get_summary

router = APIRouter(prefix="/api/stats", tags=["stats"])


@router.get("/summary", summary="기간별 지출 통계 조회")
def get_stats_summary(
    start_date: date | None = Query(None, description="조회 시작일 (YYYY-MM-DD)"),
    end_date: date | None = Query(None, description="조회 종료일 (YYYY-MM-DD)"),
    db: Session = Depends(get_db),
):
    data = get_summary(db, start_date, end_date)
    return {"success": True, "data": data}
