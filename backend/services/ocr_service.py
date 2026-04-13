"""
OCR 서비스 — Upstage Vision LLM 연동 (2주차 구현 예정)

현재는 개발/테스트용 Mock 응답을 반환합니다.
UPSTAGE_API_KEY 설정 및 langchain-upstage 설치 후 실제 OCR로 전환합니다.
"""

import os
import json
from datetime import date
from dotenv import load_dotenv
from fastapi import HTTPException

load_dotenv()

UPSTAGE_API_KEY = os.getenv("UPSTAGE_API_KEY", "")

# LangChain 선택적 임포트 — 없어도 서버 기동 가능
try:
    from langchain_upstage import ChatUpstage
    from langchain_core.messages import HumanMessage
    LANGCHAIN_AVAILABLE = True
except ImportError:
    LANGCHAIN_AVAILABLE = False

OCR_PROMPT = """아래 영수증 이미지를 분석하여 다음 JSON 형식으로만 응답하세요.
다른 텍스트 없이 JSON만 반환하세요.

{
  "date": "YYYY-MM-DD",
  "store_name": "상호명",
  "items": [
    {"name": "상품명", "quantity": 1, "price": 0}
  ],
  "total": 0,
  "category": "식료품|외식|쇼핑|교통|의료/건강|문화/여가|교육|기타 중 하나"
}

인식 불가 필드는 null로, 날짜 불명확 시 오늘 날짜로 채우세요."""


def _mock_ocr(image_path: str) -> dict:
    """개발용 Mock OCR — 파일명으로 샘플 데이터를 반환한다."""
    filename = os.path.basename(image_path).lower()

    samples = {
        "emart":    {"store_name": "이마트 강남점",   "category": "식료품",
                     "items": [{"name": "우유 1L", "quantity": 2, "price": 3200},
                                {"name": "식빵",   "quantity": 1, "price": 2500}], "total": 8900},
        "starbucks":{"store_name": "스타벅스 역삼점", "category": "외식",
                     "items": [{"name": "아메리카노", "quantity": 1, "price": 5500},
                                {"name": "케이크",   "quantity": 1, "price": 6500}], "total": 12000},
        "cu":       {"store_name": "CU 편의점",       "category": "식료품",
                     "items": [{"name": "삼각김밥", "quantity": 2, "price": 1500},
                                {"name": "음료수",  "quantity": 1, "price": 2000}], "total": 5000},
        "lotteria": {"store_name": "롯데리아",         "category": "외식",
                     "items": [{"name": "불고기버거세트", "quantity": 1, "price": 8500}], "total": 8500},
        "ikea":     {"store_name": "IKEA 광명점",     "category": "쇼핑",
                     "items": [{"name": "수납박스", "quantity": 2, "price": 12900}], "total": 25800},
        "uniqlo":   {"store_name": "유니클로",         "category": "쇼핑",
                     "items": [{"name": "기모후리스", "quantity": 1, "price": 39900}], "total": 39900},
        "cgv":      {"store_name": "CGV 강남",         "category": "문화/여가",
                     "items": [{"name": "영화 일반관", "quantity": 2, "price": 14000}], "total": 28000},
        "megabox":  {"store_name": "메가박스",          "category": "문화/여가",
                     "items": [{"name": "영화 일반관", "quantity": 1, "price": 13000}], "total": 13000},
        "medical":  {"store_name": "서울내과의원",      "category": "의료/건강",
                     "items": [{"name": "진찰료", "quantity": 1, "price": 15000}], "total": 15000},
        "taxi":     {"store_name": "카카오택시",        "category": "교통",
                     "items": [{"name": "택시요금", "quantity": 1, "price": 8300}], "total": 8300},
        "gs25":     {"store_name": "GS25 편의점",      "category": "식료품",
                     "items": [{"name": "컵라면", "quantity": 2, "price": 1500},
                                {"name": "음료",  "quantity": 1, "price": 2000}], "total": 5000},
    }

    matched = next((v for k, v in samples.items() if k in filename), None)
    if not matched:
        matched = {
            "store_name": "알 수 없는 상점",
            "category": "기타",
            "items": [{"name": "상품", "quantity": 1, "price": 10000}],
            "total": 10000,
        }

    return {
        "date": str(date.today()),
        "store_name": matched["store_name"],
        "items": matched["items"],
        "total": matched["total"],
        "category": matched["category"],
    }


async def _real_ocr(image_path: str) -> dict:
    """실제 Upstage Vision LLM OCR — LangChain 설치 후 사용."""
    import base64

    llm = ChatUpstage(api_key=UPSTAGE_API_KEY, model="solar-pro")

    with open(image_path, "rb") as f:
        image_data = f.read()

    ext = os.path.splitext(image_path)[-1].lower()
    mime_map = {".jpg": "image/jpeg", ".jpeg": "image/jpeg",
                ".png": "image/png", ".pdf": "application/pdf"}
    mime_type = mime_map.get(ext, "image/jpeg")
    encoded = base64.b64encode(image_data).decode("utf-8")

    message = HumanMessage(content=[
        {"type": "text", "text": OCR_PROMPT},
        {"type": "image_url", "image_url": {"url": f"data:{mime_type};base64,{encoded}"}},
    ])

    response = await llm.ainvoke([message])
    raw_text = response.content.strip()

    if "```" in raw_text:
        raw_text = raw_text.split("```")[1]
        if raw_text.startswith("json"):
            raw_text = raw_text[4:]

    return json.loads(raw_text)


async def analyze_receipt(image_path: str) -> dict:
    """
    영수증 이미지를 분석하여 구조화된 JSON을 반환한다.

    - UPSTAGE_API_KEY 설정 + langchain-upstage 설치 시: 실제 OCR 실행
    - 그 외: 개발용 Mock 응답 반환
    """
    use_real_ocr = LANGCHAIN_AVAILABLE and bool(UPSTAGE_API_KEY)

    if use_real_ocr:
        try:
            return await _real_ocr(image_path)
        except json.JSONDecodeError:
            raise HTTPException(
                status_code=502,
                detail={"code": "OCR_FAILED", "message": "영수증 분석 결과를 파싱할 수 없습니다."},
            )
        except Exception as e:
            raise HTTPException(
                status_code=502,
                detail={"code": "OCR_FAILED", "message": f"영수증 분석 중 오류: {str(e)}"},
            )

    # Mock 모드 — 개발/테스트용
    return _mock_ocr(image_path)
