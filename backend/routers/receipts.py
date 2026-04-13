import json
from datetime import date
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from models.receipt import Receipt, ReceiptItem
from schemas.receipt import ReceiptUpdate, ReceiptResponse, ReceiptListResponse
from services.ocr_service import analyze_receipt
from utils.file_handler import save_upload_file, delete_file

router = APIRouter(prefix="/api/receipts", tags=["receipts"])


# ── POST /api/receipts/upload ─────────────────────────────
@router.post("/upload", summary="영수증 업로드 및 OCR 분석")
async def upload_receipt(
    file: UploadFile = File(..., description="JPG, PNG, PDF (최대 10MB)"),
    db: Session = Depends(get_db),
):
    image_path = await save_upload_file(file)

    try:
        ocr_result = await analyze_receipt(image_path)
    except HTTPException:
        delete_file(image_path)
        raise

    receipt_date = date.fromisoformat(ocr_result.get("date") or str(date.today()))
    receipt = Receipt(
        store_name=ocr_result.get("store_name", "알 수 없음"),
        date=receipt_date,
        total_amount=ocr_result.get("total", 0),
        category=ocr_result.get("category"),
        image_path=image_path,
        raw_json=json.dumps(ocr_result, ensure_ascii=False),
    )
    db.add(receipt)
    db.flush()  # id 확보

    for item in ocr_result.get("items", []):
        qty = item.get("quantity", 1)
        price = item.get("price", 0)
        db.add(ReceiptItem(
            receipt_id=receipt.id,
            item_name=item.get("name", ""),
            quantity=qty,
            unit_price=price,
            total_price=qty * price,
        ))

    db.commit()
    db.refresh(receipt)

    return {
        "success": True,
        "data": {"receipt_id": receipt.id, "ocr_result": ocr_result},
        "message": "영수증 분석이 완료되었습니다.",
    }


# ── GET /api/receipts ─────────────────────────────────────
@router.get("", summary="영수증 목록 조회")
def list_receipts(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    category: str | None = Query(None),
    start_date: date | None = Query(None),
    end_date: date | None = Query(None),
    keyword: str | None = Query(None, description="상호명 부분 검색"),
    db: Session = Depends(get_db),
):
    query = db.query(Receipt)

    if category:
        query = query.filter(Receipt.category == category)
    if start_date:
        query = query.filter(Receipt.date >= start_date)
    if end_date:
        query = query.filter(Receipt.date <= end_date)
    if keyword:
        query = query.filter(Receipt.store_name.ilike(f"%{keyword}%"))

    total = query.count()
    receipts = (
        query.order_by(Receipt.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return {
        "success": True,
        "data": {
            "items": [ReceiptResponse.model_validate(r) for r in receipts],
            "total": total,
            "page": page,
            "limit": limit,
            "total_pages": -(-total // limit),  # ceiling division
        },
    }


# ── GET /api/receipts/{id} ────────────────────────────────
@router.get("/{receipt_id}", summary="영수증 상세 조회")
def get_receipt(receipt_id: int, db: Session = Depends(get_db)):
    receipt = db.query(Receipt).filter(Receipt.id == receipt_id).first()
    if not receipt:
        raise HTTPException(
            status_code=404,
            detail={"code": "RECEIPT_NOT_FOUND", "message": "영수증을 찾을 수 없습니다."},
        )
    return {"success": True, "data": ReceiptResponse.model_validate(receipt)}


# ── PUT /api/receipts/{id} ────────────────────────────────
@router.put("/{receipt_id}", summary="영수증 수정")
def update_receipt(receipt_id: int, body: ReceiptUpdate, db: Session = Depends(get_db)):
    receipt = db.query(Receipt).filter(Receipt.id == receipt_id).first()
    if not receipt:
        raise HTTPException(
            status_code=404,
            detail={"code": "RECEIPT_NOT_FOUND", "message": "영수증을 찾을 수 없습니다."},
        )

    if body.store_name is not None:
        receipt.store_name = body.store_name
    if body.date is not None:
        receipt.date = body.date
    if body.total_amount is not None:
        receipt.total_amount = body.total_amount
    if body.category is not None:
        receipt.category = body.category

    if body.items is not None:
        db.query(ReceiptItem).filter(ReceiptItem.receipt_id == receipt_id).delete()
        for item in body.items:
            db.add(ReceiptItem(
                receipt_id=receipt_id,
                item_name=item.item_name,
                quantity=item.quantity,
                unit_price=item.unit_price,
                total_price=item.total_price,
            ))

    db.commit()
    db.refresh(receipt)
    return {"success": True, "data": ReceiptResponse.model_validate(receipt)}


# ── DELETE /api/receipts/{id} ─────────────────────────────
@router.delete("/{receipt_id}", summary="영수증 삭제")
def delete_receipt(receipt_id: int, db: Session = Depends(get_db)):
    receipt = db.query(Receipt).filter(Receipt.id == receipt_id).first()
    if not receipt:
        raise HTTPException(
            status_code=404,
            detail={"code": "RECEIPT_NOT_FOUND", "message": "영수증을 찾을 수 없습니다."},
        )
    delete_file(receipt.image_path)
    db.delete(receipt)
    db.commit()
    return {"success": True, "message": "영수증이 삭제되었습니다."}
