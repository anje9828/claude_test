"""
PostToolUse Hook — PRD 자동 업데이트 리마인더

backend/ 또는 frontend/ 파일이 수정되면 Claude에게
docs/PRD_AI_영수증_지출관리.md 업데이트를 지시하는 컨텍스트를 주입합니다.
docs/ 파일 수정은 무시하여 무한 루프를 방지합니다.
"""

import sys
import json
import os

data = json.load(sys.stdin)
file_path = data.get("tool_input", {}).get("file_path", "")

# Windows/Unix 경로 통일
normalized = file_path.replace("\\", "/")

is_code_file = (
    ("backend/" in normalized or "frontend/" in normalized)
    and "docs/" not in normalized
    and ".claude/" not in normalized
)

if is_code_file:
    filename = os.path.basename(file_path)
    output = {
        "hookSpecificOutput": {
            "hookEventName": "PostToolUse",
            "additionalContext": (
                f"[PRD Hook] 코드 파일 수정 감지: {filename}\n"
                "현재 작업과 관련된 docs/PRD_AI_영수증_지출관리.md 섹션을 "
                "함께 업데이트하세요 (API 스펙, 기술 스택, 구현 현황, 일정 등). "
                "이미 이번 응답에서 PRD를 업데이트했다면 이 메시지는 무시하세요."
            ),
        }
    }
    print(json.dumps(output, ensure_ascii=False))
