import os
import json
from datetime import date
from dotenv import load_dotenv
from langchain_upstage import ChatUpstage
from langchain_core.messages import HumanMessage

load_dotenv()

UPSTAGE_API_KEY = os.getenv("UPSTAGE_API_KEY", "")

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


async def analyze_receipt(image_path: str) -> dict:
    """
    Upstage Vision LLM으로 영수증 이미지를 분석하여 구조화된 JSON을 반환한다.
    실패 시 HTTPException을 발생시킨다.
    """
    from fastapi import HTTPException

    if not UPSTAGE_API_KEY:
        raise HTTPException(
            status_code=500,
            detail={"code": "OCR_FAILED", "message": "UPSTAGE_API_KEY가 설정되지 않았습니다."},
        )

    try:
        llm = ChatUpstage(
            api_key=UPSTAGE_API_KEY,
            model="solar-pro",
        )

        with open(image_path, "rb") as f:
            image_data = f.read()

        import base64
        ext = os.path.splitext(image_path)[-1].lower()
        mime_map = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".pdf": "application/pdf"}
        mime_type = mime_map.get(ext, "image/jpeg")
        encoded = base64.b64encode(image_data).decode("utf-8")

        message = HumanMessage(
            content=[
                {"type": "text", "text": OCR_PROMPT},
                {
                    "type": "image_url",
                    "image_url": {"url": f"data:{mime_type};base64,{encoded}"},
                },
            ]
        )

        response = await llm.ainvoke([message])
        raw_text = response.content.strip()

        # JSON 블록 추출 (```json ... ``` 형식 대응)
        if "```" in raw_text:
            raw_text = raw_text.split("```")[1]
            if raw_text.startswith("json"):
                raw_text = raw_text[4:]

        result = json.loads(raw_text)
        return result

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=502,
            detail={"code": "OCR_FAILED", "message": "영수증 분석 결과를 파싱할 수 없습니다."},
        )
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail={"code": "OCR_FAILED", "message": f"영수증 분석 중 오류가 발생했습니다: {str(e)}"},
        )
