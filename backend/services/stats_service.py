from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import date
from models.receipt import Receipt


def get_summary(db: Session, start_date: date | None, end_date: date | None) -> dict:
    """기간별 월간 합계 및 카테고리별 집계를 반환한다."""
    query = db.query(Receipt)

    if start_date:
        query = query.filter(Receipt.date >= start_date)
    if end_date:
        query = query.filter(Receipt.date <= end_date)

    receipts = query.all()

    total_amount = sum(r.total_amount for r in receipts)
    receipt_count = len(receipts)

    # 월별 집계
    monthly: dict[str, float] = {}
    for r in receipts:
        key = r.date.strftime("%Y-%m")
        monthly[key] = monthly.get(key, 0) + r.total_amount
    monthly_list = [{"month": k, "total_amount": v} for k, v in sorted(monthly.items())]

    # 카테고리별 집계
    category_totals: dict[str, float] = {}
    for r in receipts:
        cat = r.category or "기타"
        category_totals[cat] = category_totals.get(cat, 0) + r.total_amount

    by_category = [
        {
            "category": cat,
            "total_amount": amount,
            "percentage": round(amount / total_amount * 100, 1) if total_amount else 0,
        }
        for cat, amount in sorted(category_totals.items(), key=lambda x: -x[1])
    ]

    # 일별 집계
    daily_totals: dict[str, float] = {}
    for r in receipts:
        key = r.date.strftime("%Y-%m-%d")
        daily_totals[key] = daily_totals.get(key, 0) + r.total_amount
    daily_list = [{"date": k, "total_amount": v} for k, v in sorted(daily_totals.items())]

    return {
        "monthly": monthly_list,
        "by_category": by_category,
        "daily": daily_list,
        "total_amount": total_amount,
        "receipt_count": receipt_count,
    }
