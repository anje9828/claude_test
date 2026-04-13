from fastapi import APIRouter

router = APIRouter(prefix="/api/categories", tags=["categories"])

CATEGORIES = [
    {"code": "food",      "label": "식료품"},
    {"code": "dining",    "label": "외식"},
    {"code": "shopping",  "label": "쇼핑"},
    {"code": "transport", "label": "교통"},
    {"code": "medical",   "label": "의료/건강"},
    {"code": "culture",   "label": "문화/여가"},
    {"code": "education", "label": "교육"},
    {"code": "etc",       "label": "기타"},
]


@router.get("", summary="카테고리 목록 조회")
def get_categories():
    return {"success": True, "data": CATEGORIES}
