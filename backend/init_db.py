"""
개발용 DB 초기화 및 시드 데이터 스크립트

사용법 (backend/ 디렉토리에서):
    python init_db.py            # 테이블 생성만
    python init_db.py --seed     # 테이블 생성 + 샘플 데이터 삽입
    python init_db.py --reset    # DB 초기화 후 샘플 데이터 삽입
"""

import sys
import os
from datetime import date, timedelta

# backend/ 디렉토리를 경로에 추가
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import engine, SessionLocal, Base
from models.receipt import Receipt, ReceiptItem


# ── 샘플 데이터 ────────────────────────────────────────────
# 최근 3개월 spread — 통계 화면 검증용
TODAY = date.today()

SAMPLE_RECEIPTS = [
    # 이번 달
    {
        "store_name": "이마트 강남점",
        "date": TODAY - timedelta(days=2),
        "total_amount": 35600,
        "category": "식료품",
        "items": [
            {"item_name": "우유 1L",    "quantity": 2, "unit_price": 3200, "total_price": 6400},
            {"item_name": "식빵",        "quantity": 1, "unit_price": 2500, "total_price": 2500},
            {"item_name": "계란 10구",  "quantity": 1, "unit_price": 5800, "total_price": 5800},
            {"item_name": "닭가슴살",   "quantity": 2, "unit_price": 7200, "total_price": 14400},
            {"item_name": "두부",        "quantity": 2, "unit_price": 3250, "total_price": 6500},
        ],
    },
    {
        "store_name": "스타벅스 역삼점",
        "date": TODAY - timedelta(days=3),
        "total_amount": 12000,
        "category": "외식",
        "items": [
            {"item_name": "아메리카노 Tall", "quantity": 1, "unit_price": 5500, "total_price": 5500},
            {"item_name": "케이크",          "quantity": 1, "unit_price": 6500, "total_price": 6500},
        ],
    },
    {
        "store_name": "CGV 강남",
        "date": TODAY - timedelta(days=5),
        "total_amount": 28000,
        "category": "문화/여가",
        "items": [
            {"item_name": "영화 일반관", "quantity": 2, "unit_price": 14000, "total_price": 28000},
        ],
    },
    {
        "store_name": "카카오택시",
        "date": TODAY - timedelta(days=6),
        "total_amount": 8300,
        "category": "교통",
        "items": [
            {"item_name": "택시요금", "quantity": 1, "unit_price": 8300, "total_price": 8300},
        ],
    },
    {
        "store_name": "서울내과의원",
        "date": TODAY - timedelta(days=8),
        "total_amount": 15000,
        "category": "의료/건강",
        "items": [
            {"item_name": "진찰료",    "quantity": 1, "unit_price": 10000, "total_price": 10000},
            {"item_name": "약제비",    "quantity": 1, "unit_price": 5000,  "total_price": 5000},
        ],
    },
    {
        "store_name": "유니클로",
        "date": TODAY - timedelta(days=10),
        "total_amount": 79800,
        "category": "쇼핑",
        "items": [
            {"item_name": "기모후리스", "quantity": 1, "unit_price": 39900, "total_price": 39900},
            {"item_name": "히트텍",    "quantity": 2, "unit_price": 19950, "total_price": 39900},
        ],
    },
    # 지난 달
    {
        "store_name": "GS25 편의점",
        "date": TODAY - timedelta(days=35),
        "total_amount": 5000,
        "category": "식료품",
        "items": [
            {"item_name": "컵라면",   "quantity": 2, "unit_price": 1500, "total_price": 3000},
            {"item_name": "음료수",   "quantity": 1, "unit_price": 2000, "total_price": 2000},
        ],
    },
    {
        "store_name": "롯데리아",
        "date": TODAY - timedelta(days=38),
        "total_amount": 17000,
        "category": "외식",
        "items": [
            {"item_name": "불고기버거세트", "quantity": 1, "unit_price": 8500, "total_price": 8500},
            {"item_name": "새우버거세트",   "quantity": 1, "unit_price": 8500, "total_price": 8500},
        ],
    },
    {
        "store_name": "IKEA 광명점",
        "date": TODAY - timedelta(days=42),
        "total_amount": 51800,
        "category": "쇼핑",
        "items": [
            {"item_name": "수납박스",   "quantity": 2, "unit_price": 12900, "total_price": 25800},
            {"item_name": "캔들",       "quantity": 1, "unit_price": 14900, "total_price": 14900},
            {"item_name": "행거",       "quantity": 1, "unit_price": 11100, "total_price": 11100},
        ],
    },
    {
        "store_name": "메가박스",
        "date": TODAY - timedelta(days=50),
        "total_amount": 26000,
        "category": "문화/여가",
        "items": [
            {"item_name": "영화 일반관", "quantity": 2, "unit_price": 13000, "total_price": 26000},
        ],
    },
    # 2개월 전
    {
        "store_name": "CU 편의점",
        "date": TODAY - timedelta(days=65),
        "total_amount": 5000,
        "category": "식료품",
        "items": [
            {"item_name": "삼각김밥", "quantity": 2, "unit_price": 1500, "total_price": 3000},
            {"item_name": "음료수",   "quantity": 1, "unit_price": 2000, "total_price": 2000},
        ],
    },
    {
        "store_name": "강남 약국",
        "date": TODAY - timedelta(days=70),
        "total_amount": 12000,
        "category": "의료/건강",
        "items": [
            {"item_name": "종합감기약", "quantity": 1, "unit_price": 8000, "total_price": 8000},
            {"item_name": "비타민C",    "quantity": 1, "unit_price": 4000, "total_price": 4000},
        ],
    },
    {
        "store_name": "스타벅스 선릉점",
        "date": TODAY - timedelta(days=75),
        "total_amount": 9500,
        "category": "외식",
        "items": [
            {"item_name": "콜드브루",  "quantity": 1, "unit_price": 6000, "total_price": 6000},
            {"item_name": "머핀",      "quantity": 1, "unit_price": 3500, "total_price": 3500},
        ],
    },
    {
        "store_name": "카카오택시",
        "date": TODAY - timedelta(days=80),
        "total_amount": 11200,
        "category": "교통",
        "items": [
            {"item_name": "택시요금", "quantity": 1, "unit_price": 11200, "total_price": 11200},
        ],
    },
    {
        "store_name": "이마트 강남점",
        "date": TODAY - timedelta(days=85),
        "total_amount": 42100,
        "category": "식료품",
        "items": [
            {"item_name": "쌀 5kg",   "quantity": 1, "unit_price": 18900, "total_price": 18900},
            {"item_name": "참기름",   "quantity": 1, "unit_price": 7200,  "total_price": 7200},
            {"item_name": "과일 모음", "quantity": 1, "unit_price": 16000, "total_price": 16000},
        ],
    },
]


# ── 초기화 함수들 ───────────────────────────────────────────
def create_tables():
    print("테이블 생성 중...")
    Base.metadata.create_all(bind=engine)
    print("  [OK]receipts 테이블")
    print("  [OK]receipt_items 테이블")


def drop_tables():
    print("기존 테이블 삭제 중...")
    Base.metadata.drop_all(bind=engine)
    print("  [OK]완료")


def seed_data():
    db = SessionLocal()
    try:
        existing = db.query(Receipt).count()
        if existing > 0:
            print(f"이미 {existing}개의 데이터가 있습니다. --reset 옵션으로 초기화 후 시드하세요.")
            return

        print(f"샘플 데이터 삽입 중 ({len(SAMPLE_RECEIPTS)}개 영수증)...")
        for data in SAMPLE_RECEIPTS:
            receipt = Receipt(
                store_name=data["store_name"],
                date=data["date"],
                total_amount=data["total_amount"],
                category=data["category"],
                image_path=None,
                raw_json=None,
            )
            db.add(receipt)
            db.flush()

            for item in data["items"]:
                db.add(ReceiptItem(
                    receipt_id=receipt.id,
                    item_name=item["item_name"],
                    quantity=item["quantity"],
                    unit_price=item["unit_price"],
                    total_price=item["total_price"],
                ))

        db.commit()

        total = sum(d["total_amount"] for d in SAMPLE_RECEIPTS)
        print(f"  [OK]{len(SAMPLE_RECEIPTS)}개 영수증 삽입 완료")
        print(f"  [OK]총 지출액: {total:,}원")
    finally:
        db.close()


# ── 메인 ───────────────────────────────────────────────────
if __name__ == "__main__":
    args = sys.argv[1:]

    if "--reset" in args:
        drop_tables()
        create_tables()
        seed_data()
    elif "--seed" in args:
        create_tables()
        seed_data()
    else:
        create_tables()
        print("시드 데이터가 필요하면: python init_db.py --seed")

    print("\nDB 초기화 완료!")
