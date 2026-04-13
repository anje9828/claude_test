"""
Day 4 — Upstage API 연동 테스트 스크립트

사용법 (backend/ 디렉토리에서):
    python test_ocr.py                          # 기본: 이마트 영수증 테스트
    python test_ocr.py ../images/02_starbucks.png  # 특정 이미지 지정

확인 항목:
    1. UPSTAGE_API_KEY 로드 여부
    2. Upstage information-extract API 연결 성공 여부
    3. 영수증 JSON 파싱 결과 출력
"""

import sys
import os
import json
import asyncio
import base64
from pathlib import Path

# backend/ 경로를 sys.path에 추가
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv

load_dotenv()

UPSTAGE_API_KEY = os.getenv("UPSTAGE_API_KEY", "")
UPSTAGE_BASE_URL = "https://api.upstage.ai/v1"

SEP = "─" * 55


def print_section(title: str):
    print(f"\n{SEP}")
    print(f"  {title}")
    print(SEP)


# ── 1. 환경변수 확인 ──────────────────────────────────────────
print_section("1. 환경변수 확인")

if not UPSTAGE_API_KEY:
    print("[FAIL] UPSTAGE_API_KEY 가 설정되지 않았습니다.")
    print("       backend/.env 파일에 UPSTAGE_API_KEY=up-xxxx 를 추가하세요.")
    sys.exit(1)

masked = UPSTAGE_API_KEY[:8] + "..." + UPSTAGE_API_KEY[-4:]
print(f"[OK]   UPSTAGE_API_KEY = {masked}")


# ── 2. openai SDK 임포트 ──────────────────────────────────────
print_section("2. OpenAI SDK (Upstage 호환) 임포트")

try:
    from openai import OpenAI
    client = OpenAI(api_key=UPSTAGE_API_KEY, base_url=UPSTAGE_BASE_URL)
    print(f"[OK]   OpenAI SDK 임포트 성공 (base_url={UPSTAGE_BASE_URL})")
except ImportError as e:
    print(f"[FAIL] openai 패키지 임포트 실패: {e}")
    print("       pip install openai 를 실행하세요.")
    sys.exit(1)


# ── 3. 테스트 이미지 선택 ─────────────────────────────────────
print_section("3. 테스트 이미지 선택")

# CLI 인수 또는 기본 샘플 이미지
if len(sys.argv) > 1:
    image_path = Path(sys.argv[1])
else:
    # images/ 디렉토리에서 자동 탐색
    candidates = [
        Path("../images/01_emart.png"),
        Path("../images/02_starbucks.png"),
        Path("../images/03_cu.jpg"),
    ]
    image_path = next((p for p in candidates if p.exists()), None)

if image_path is None or not Path(image_path).exists():
    print(f"[FAIL] 테스트 이미지를 찾을 수 없습니다.")
    print("       사용법: python test_ocr.py <이미지_경로>")
    print("       예:     python test_ocr.py ../images/01_emart.png")
    sys.exit(1)

image_path = Path(image_path).resolve()
size_kb = image_path.stat().st_size / 1024
print(f"[OK]   이미지: {image_path.name}  ({size_kb:.1f} KB)")


# ── 4. Upstage information-extract API 호출 ───────────────────
print_section("4. Upstage information-extract API 호출")

ext = image_path.suffix.lower()
mime_map = {
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
    ".png": "image/png",  ".pdf": "application/pdf",
}
mime_type = mime_map.get(ext, "image/jpeg")

with open(image_path, "rb") as f:
    encoded = base64.b64encode(f.read()).decode("utf-8")

RECEIPT_SCHEMA = {
    "name": "receipt_schema",
    "schema": {
        "type": "object",
        "properties": {
            "date":       {"type": "string",  "description": "날짜 (YYYY-MM-DD)"},
            "store_name": {"type": "string",  "description": "상호명"},
            "items": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "name":     {"type": "string"},
                        "quantity": {"type": "integer"},
                        "price":    {"type": "integer"},
                    },
                    "required": ["name", "quantity", "price"],
                },
            },
            "total":    {"type": "integer", "description": "총 결제금액(원)"},
            "category": {
                "type": "string",
                "enum": ["식료품", "외식", "쇼핑", "교통", "의료/건강", "문화/여가", "교육", "기타"],
            },
        },
        "required": ["date", "store_name", "items", "total", "category"],
    },
}

print(f"       model  : information-extract")
print(f"       mime   : {mime_type}")
print(f"       encoded: {len(encoded):,} chars")
print("\n  API 호출 중...")

try:
    response = client.chat.completions.create(
        model="information-extract",
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:{mime_type};base64,{encoded}"},
                    }
                ],
            }
        ],
        response_format={
            "type": "json_schema",
            "json_schema": RECEIPT_SCHEMA,
        },
    )
    print("[OK]   API 호출 성공")
except Exception as e:
    print(f"[FAIL] API 호출 실패: {e}")
    sys.exit(1)


# ── 5. 결과 파싱 및 출력 ──────────────────────────────────────
print_section("5. 결과 파싱")

raw = response.choices[0].message.content
try:
    result = json.loads(raw)
    print("[OK]   JSON 파싱 성공\n")
    print(json.dumps(result, ensure_ascii=False, indent=2))
except json.JSONDecodeError as e:
    print(f"[FAIL] JSON 파싱 실패: {e}")
    print(f"       원본 응답: {raw[:300]}")
    sys.exit(1)


# ── 6. 사용량 정보 ────────────────────────────────────────────
print_section("6. 토큰 사용량")
usage = response.usage
if usage:
    print(f"       prompt_tokens     : {usage.prompt_tokens:,}")
    print(f"       completion_tokens : {usage.completion_tokens:,}")
    print(f"       total_tokens      : {usage.total_tokens:,}")
else:
    print("       사용량 정보 없음")

print(f"\n{SEP}")
print("  [완료] Upstage API 연동 테스트 성공!")
print(SEP)
