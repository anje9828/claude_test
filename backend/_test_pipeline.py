"""임시 파이프라인 검증 스크립트"""
import requests, json, os
from openai import OpenAI
from dotenv import load_dotenv
load_dotenv()

api_key = os.getenv("UPSTAGE_API_KEY")

# Step 1: OCR
print("[Step 1] OCR 텍스트 추출...")
ocr_url = "https://api.upstage.ai/v1/document-digitization"
headers = {"Authorization": f"Bearer {api_key}"}
with open("../images/01_emart.png", "rb") as f:
    resp = requests.post(
        ocr_url, headers=headers,
        files={"document": ("01_emart.png", f, "image/png")},
        data={"model": "ocr"}, timeout=30
    )

ocr_text = resp.json()["pages"][0]["text"]
print(f"OCR 완료, 텍스트 길이: {len(ocr_text)}")

# Step 2: solar-pro 구조화
print("[Step 2] solar-pro 구조화...")
client = OpenAI(api_key=api_key, base_url="https://api.upstage.ai/v1")

PROMPT = (
    "다음은 영수증 OCR 텍스트입니다. 아래 JSON 형식으로만 응답하세요.\n\n"
    '{"date":"YYYY-MM-DD","store_name":"상호명",'
    '"items":[{"name":"상품명","quantity":1,"price":0}],'
    '"total":0,"category":"식료품|외식|쇼핑|교통|의료/건강|문화/여가|교육|기타 중 하나"}\n\n'
    "영수증 텍스트:\n" + ocr_text[:2000]
)

response = client.chat.completions.create(
    model="solar-pro",
    messages=[{"role": "user", "content": PROMPT}],
    temperature=0,
)

raw = response.choices[0].message.content.strip()
if "```" in raw:
    parts = raw.split("```")
    raw = parts[1]
    if raw.startswith("json"):
        raw = raw[4:]

result = json.loads(raw)
print(json.dumps(result, ensure_ascii=False, indent=2))
print(f"토큰 사용: {response.usage.total_tokens}")
