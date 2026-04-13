"""
Vercel Python 서버리스 진입점

Vercel은 api/index.py 를 자동으로 서버리스 함수로 인식한다.
vercel.json 의 rewrites 규칙에 의해 /api/* 요청이 모두 이 파일로 라우팅된다.

주의사항:
- Vercel 서버리스는 /tmp 디렉토리만 쓰기 가능
- 환경변수 설정 (Vercel 대시보드 > Settings > Environment Variables):
    UPSTAGE_API_KEY   : Upstage API 키
    DATABASE_URL      : sqlite:////tmp/receipts.db
    UPLOAD_DIR        : /tmp/uploads
    CORS_ORIGINS      : (동일 도메인 배포 시 설정 불필요)
"""

import sys
import os

# backend/ 패키지를 Python 모듈 경로에 추가
_backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "backend")
sys.path.insert(0, _backend_dir)

# FastAPI 앱 임포트 — Vercel ASGI 런타임이 app 객체를 직접 실행
from main import app  # noqa: F401, E402
