"""
Day 4 — Upstage API 연동 테스트 스크립트

2단계 파이프라인:
  Step 1. Upstage Document Digitization API (model: ocr) → 텍스트 추출
  Step 2. Upstage solar-pro2 (chat completions)         → JSON 구조화

사용법 (backend/ 디렉토리에서):
    python test_ocr.py                             # 기본: 이마트 영수증
    python test_ocr.py ../images/02_starbucks.png  # 특정 이미지 지정
"""

import sys
import os
import json
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
import requests as http_requests

load_dotenv()

UPSTAGE_API_KEY  = os.getenv("UPSTAGE_API_KEY", "")
UPSTAGE_BASE_URL = "https://api.upstage.ai/v1"
OCR_URL          = f"{UPSTAGE_BASE_URL}/document-parse"   # 구 /document-digitization → /document-parse

SEP = "─" * 55


def section(title: str):
    print(f"\n{SEP}\n  {title}\n{SEP}")


# ── 1. 환경변수 확인 ──────────────────────────────────────────
section("1. 환경변수 확인")

if not UPSTAGE_API_KEY:
    print("[FAIL] UPSTAGE_API_KEY 가 설정되지 않았습니다.")
    print("       backend/.env 파일에 UPSTAGE_API_KEY=up-xxxx 를 추가하세요.")
    sys.exit(1)

masked = UPSTAGE_API_KEY[:8] + "..." + UPSTAGE_API_KEY[-4:]
print(f"[OK]   UPSTAGE_API_KEY = {masked}")


# ── 2. OpenAI SDK 임포트 ─────────────────────────────────────
section("2. OpenAI SDK (Upstage 호환) 임포트")

try:
    from openai import OpenAI
    client = OpenAI(api_key=UPSTAGE_API_KEY, base_url=UPSTAGE_BASE_URL)
    print(f"[OK]   OpenAI SDK 임포트 성공")
except ImportError as e:
    print(f"[FAIL] openai 패키지 없음: {e}")
    print("       pip install openai")
    sys.exit(1)


# ── 3. 테스트 이미지 선택 ─────────────────────────────────────
section("3. 테스트 이미지 선택")

if len(sys.argv) > 1:
    image_path = Path(sys.argv[1])
else:
    candidates = [
        Path("../images/01_emart.png"),
        Path("../images/02_starbucks.png"),
        Path("../images/03_cu.jpg"),
    ]
    image_path = next((p for p in candidates if p.exists()), None)

if image_path is None or not Path(image_path).exists():
    print("[FAIL] 테스트 이미지를 찾을 수 없습니다.")
    print("       사용법: python test_ocr.py <이미지_경로>")
    print("       예:     python test_ocr.py ../images/01_emart.png")
    sys.exit(1)

image_path = Path(image_path).resolve()
size_kb = image_path.stat().st_size / 1024
ext = image_path.suffix.lower()
mime_map = {".jpg": "image/jpeg", ".jpeg": "image/jpeg",
            ".png": "image/png", ".pdf": "application/pdf"}
mime_type = mime_map.get(ext, "image/jpeg")

print(f"[OK]   파일  : {image_path.name}  ({size_kb:.1f} KB)")
print(f"       MIME  : {mime_type}")


# ── 4. Step 1 — Document Parse API (텍스트 추출) ─────────────
section("4. Step 1 — Document Parse API (텍스트 추출)")

print(f"       URL   : {OCR_URL}")
print("\n  API 호출 중...")

try:
    with open(image_path, "rb") as f:
        resp = http_requests.post(
            OCR_URL,
            headers={"Authorization": f"Bearer {UPSTAGE_API_KEY}"},
            files={"document": (image_path.name, f, mime_type)},
            timeout=60,
        )
    resp.raise_for_status()
except Exception as e:
    print(f"[FAIL] Document Parse 호출 실패: {e}")
    sys.exit(1)

data = resp.json()

# 신규 응답 형식: {"content": {"text": "...", "html": "...", "markdown": "..."}}
if "content" in data:
    ocr_text = (data["content"].get("text") or data["content"].get("markdown") or "").strip()
    page_count = data.get("usage", {}).get("pages", "?")
else:
    # 구 폴백
    pages = data.get("pages", [])
    ocr_text = "\n".join(p.get("text", "") for p in pages).strip()
    page_count = len(pages)

if not ocr_text:
    print("[WARN] 추출된 텍스트가 없습니다. 이미지 품질을 확인하세요.")
    ocr_text = "(텍스트 없음)"
else:
    print(f"[OK]   텍스트 추출 성공 ({len(ocr_text)} chars, {page_count} page(s))\n")
    preview = ocr_text[:300].replace("\n", " / ")
    print(f"       미리보기: {preview}{'...' if len(ocr_text) > 300 else ''}")


# ── 5. Step 2 — solar-pro2 (JSON 구조화) ─────────────────────
section("5. Step 2 — solar-pro2 (구조화 JSON 변환)")

STRUCTURE_PROMPT = """\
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
""" + ocr_text[:3000]

print(f"       model : solar-pro3")
print("\n  API 호출 중...")

try:
    response = client.chat.completions.create(
        model="solar-pro3",
        messages=[{"role": "user", "content": STRUCTURE_PROMPT}],
        temperature=0,
    )
    print("[OK]   solar-pro2 호출 성공")
except Exception as e:
    print(f"[FAIL] solar-pro2 호출 실패: {e}")
    sys.exit(1)


# ── 6. 결과 파싱 및 출력 ──────────────────────────────────────
section("6. 결과 파싱")

raw = response.choices[0].message.content.strip()

# 마크다운 코드 블록 제거
if "```" in raw:
    parts = raw.split("```")
    raw = parts[1]
    if raw.startswith("json"):
        raw = raw[4:]
    raw = raw.strip()

try:
    result = json.loads(raw)
    print("[OK]   JSON 파싱 성공\n")
    print(json.dumps(result, ensure_ascii=False, indent=2))
except json.JSONDecodeError as e:
    print(f"[FAIL] JSON 파싱 실패: {e}")
    print(f"       원본 응답:\n{raw[:500]}")
    sys.exit(1)


# ── 7. 토큰 사용량 ────────────────────────────────────────────
section("7. 토큰 사용량")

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
