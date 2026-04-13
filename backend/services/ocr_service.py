"""
OCR 서비스 — Upstage Document AI 2단계 파이프라인

Step 1: Upstage Document Digitization API → 이미지/PDF에서 텍스트 추출
Step 2: Upstage solar-pro → 추출 텍스트를 구조화된 JSON으로 변환

Mock 모드: UPSTAGE_API_KEY 미설정 시 파일명 기반 샘플 데이터 반환
"""

import os
import json
import asyncio
from datetime import date
from dotenv import load_dotenv
from fastapi import HTTPException

load_dotenv()

UPSTAGE_API_KEY = os.getenv("UPSTAGE_API_KEY", "")
UPSTAGE_BASE_URL = "https://api.upstage.ai/v1"
UPSTAGE_DOC_PARSE_URL = f"{UPSTAGE_BASE_URL}/document-parse"   # 구 /document-digitization 대체

# OpenAI SDK (Upstage 호환) — 선택적 임포트
try:
    import requests as _requests
    from openai import OpenAI as _OpenAI
    _client = _OpenAI(api_key=UPSTAGE_API_KEY, base_url=UPSTAGE_BASE_URL) if UPSTAGE_API_KEY else None
    SDK_AVAILABLE = True
except ImportError:
    _client = None
    SDK_AVAILABLE = False

# JSON 파싱 헬퍼
_JSON_FENCE = "```"

_STRUCTURE_PROMPT_PREFIX = """\
다음은 영수증 OCR 텍스트입니다. 아래 JSON 형식으로만 응답하세요. 다른 텍스트 없이 JSON만 반환하세요.

{
  "date": "YYYY-MM-DD",
  "store_name": "상호명",
  "items": [{"name": "상품명", "quantity": 1, "price": 0}],
  "total": 0,
  "category": "식료품|외식|쇼핑|교통|의료/건강|문화/여가|교육|기타 중 하나"
}

규칙:
- date: 인식 불가 시 오늘 날짜(YYYY-MM-DD)
- items.price: 단가(원 단위 정수)
- total: 최종 결제 금액(원 단위 정수)
- category: 위 8가지 중 가장 적합한 하나만 선택

영수증 텍스트:
"""


def _extract_json(raw: str) -> dict:
    """모델 응답에서 JSON 블록을 추출하여 파싱한다."""
    text = raw.strip()
    if _JSON_FENCE in text:
        parts = text.split(_JSON_FENCE)
        text = parts[1]
        if text.startswith("json"):
            text = text[4:]
    return json.loads(text.strip())


def _mock_ocr(image_path: str) -> dict:
    """개발용 Mock OCR — 파일명으로 샘플 데이터를 반환한다."""
    filename = os.path.basename(image_path).lower()

    samples = {
        "emart":     {"store_name": "이마트 강남점",   "category": "식료품",
                      "items": [{"name": "우유 1L",  "quantity": 2, "price": 3200},
                                 {"name": "식빵",     "quantity": 1, "price": 2500}], "total": 8900},
        "starbucks": {"store_name": "스타벅스 역삼점", "category": "외식",
                      "items": [{"name": "아메리카노", "quantity": 1, "price": 5500},
                                 {"name": "케이크",    "quantity": 1, "price": 6500}], "total": 12000},
        "cu":        {"store_name": "CU 편의점",       "category": "식료품",
                      "items": [{"name": "삼각김밥", "quantity": 2, "price": 1500},
                                 {"name": "음료수",   "quantity": 1, "price": 2000}], "total": 5000},
        "lotteria":  {"store_name": "롯데리아",         "category": "외식",
                      "items": [{"name": "불고기버거세트", "quantity": 1, "price": 8500}], "total": 8500},
        "ikea":      {"store_name": "IKEA 광명점",     "category": "쇼핑",
                      "items": [{"name": "수납박스", "quantity": 2, "price": 12900}], "total": 25800},
        "uniqlo":    {"store_name": "유니클로",         "category": "쇼핑",
                      "items": [{"name": "기모후리스", "quantity": 1, "price": 39900}], "total": 39900},
        "cgv":       {"store_name": "CGV 강남",         "category": "문화/여가",
                      "items": [{"name": "영화 일반관", "quantity": 2, "price": 14000}], "total": 28000},
        "megabox":   {"store_name": "메가박스",          "category": "문화/여가",
                      "items": [{"name": "영화 일반관", "quantity": 1, "price": 13000}], "total": 13000},
        "medical":   {"store_name": "서울내과의원",      "category": "의료/건강",
                      "items": [{"name": "진찰료", "quantity": 1, "price": 15000}], "total": 15000},
        "taxi":      {"store_name": "카카오택시",        "category": "교통",
                      "items": [{"name": "택시요금", "quantity": 1, "price": 8300}], "total": 8300},
        "gs25":      {"store_name": "GS25 편의점",      "category": "식료품",
                      "items": [{"name": "컵라면", "quantity": 2, "price": 1500},
                                 {"name": "음료",   "quantity": 1, "price": 2000}], "total": 5000},
        "lotte":     {"store_name": "롯데백화점",        "category": "쇼핑",
                      "items": [{"name": "의류", "quantity": 1, "price": 89000}], "total": 89000},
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
        "date":       str(date.today()),
        "store_name": matched["store_name"],
        "items":      matched["items"],
        "total":      matched["total"],
        "category":   matched["category"],
    }


def _ocr_extract_text(image_path: str) -> str:
    """
    Upstage Document Parse API로 이미지/PDF에서 텍스트를 추출한다.
    (구 Document Digitization API → /document-parse 로 엔드포인트 변경)
    (동기 함수 — asyncio.to_thread 로 래핑하여 호출)
    """
    ext = os.path.splitext(image_path)[-1].lower()
    mime_map = {
        ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
        ".png": "image/png",  ".pdf": "application/pdf",
    }
    mime_type = mime_map.get(ext, "image/jpeg")

    headers = {"Authorization": f"Bearer {UPSTAGE_API_KEY}"}
    with open(image_path, "rb") as f:
        resp = _requests.post(
            UPSTAGE_DOC_PARSE_URL,
            headers=headers,
            files={"document": (os.path.basename(image_path), f, mime_type)},
            timeout=60,
        )

    resp.raise_for_status()
    data = resp.json()

    # 신규 document-parse 응답 형식: {"content": {"text": "...", "html": "...", "markdown": "..."}}
    if "content" in data:
        text = (
            data["content"].get("text")
            or data["content"].get("markdown")
            or ""
        )
        return text.strip()

    # 구 document-digitization 폴백: {"pages": [{"text": "..."}, ...]}
    pages = data.get("pages", [])
    return "\n".join(p.get("text", "") for p in pages)


def _solar_structure(ocr_text: str) -> dict:
    """
    solar-pro2 모델로 OCR 텍스트를 구조화된 JSON으로 변환한다.
    (동기 함수 — asyncio.to_thread 로 래핑하여 호출)
    """
    prompt = _STRUCTURE_PROMPT_PREFIX + ocr_text[:3000]

    response = _client.chat.completions.create(
        model="solar-pro3",   # solar-pro2 → solar-pro3 (2026-04 모델 업데이트)
        messages=[{"role": "user", "content": prompt}],
        temperature=0,
    )

    raw = response.choices[0].message.content
    result = _extract_json(raw)

    # 날짜 누락 방어
    if not result.get("date"):
        result["date"] = str(date.today())

    return result


async def _real_ocr(image_path: str) -> dict:
    """2단계 파이프라인을 비동기로 실행한다."""
    # 블로킹 I/O를 별도 스레드에서 실행
    ocr_text = await asyncio.to_thread(_ocr_extract_text, image_path)
    result = await asyncio.to_thread(_solar_structure, ocr_text)
    return result


async def analyze_receipt(image_path: str) -> dict:
    """
    영수증 이미지를 분석하여 구조화된 JSON을 반환한다.

    - UPSTAGE_API_KEY 설정 시: Upstage OCR + solar-pro 실제 분석
    - 미설정 시: 개발용 Mock 응답 반환
    """
    use_real = SDK_AVAILABLE and bool(UPSTAGE_API_KEY) and _client is not None

    if use_real:
        try:
            return await _real_ocr(image_path)
        except json.JSONDecodeError:
            raise HTTPException(
                status_code=502,
                detail={
                    "code": "OCR_PARSE_FAILED",
                    "message": "영수증 분석 결과를 파싱할 수 없습니다.",
                },
            )
        except Exception as e:
            raise HTTPException(
                status_code=502,
                detail={
                    "code": "OCR_FAILED",
                    "message": f"영수증 분석 중 오류: {str(e)}",
                },
            )

    return _mock_ocr(image_path)
