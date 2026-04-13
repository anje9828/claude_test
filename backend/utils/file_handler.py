import os
import uuid
import aiofiles
from fastapi import UploadFile, HTTPException
from dotenv import load_dotenv

load_dotenv()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
MAX_UPLOAD_SIZE = int(os.getenv("MAX_UPLOAD_SIZE", 10 * 1024 * 1024))  # 10MB

ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "application/pdf"}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".pdf"}


def validate_file(file: UploadFile) -> None:
    """MIME 타입 및 확장자 화이트리스트 검증"""
    if file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=422,
            detail={"code": "INVALID_FILE_TYPE", "message": f"허용된 파일 형식: JPG, PNG, PDF"},
        )

    ext = os.path.splitext(file.filename or "")[-1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=422,
            detail={"code": "INVALID_FILE_TYPE", "message": f"허용된 확장자: .jpg, .jpeg, .png, .pdf"},
        )


async def save_upload_file(file: UploadFile) -> str:
    """
    파일을 UPLOAD_DIR에 UUID 파일명으로 저장하고 저장 경로를 반환한다.
    경로 순회(Path Traversal) 방지를 위해 파일명을 UUID로 재생성한다.
    """
    validate_file(file)

    ext = os.path.splitext(file.filename or "")[-1].lower()
    unique_filename = f"{uuid.uuid4().hex}{ext}"
    save_path = os.path.join(UPLOAD_DIR, unique_filename)

    os.makedirs(UPLOAD_DIR, exist_ok=True)

    contents = await file.read()
    if len(contents) > MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=413,
            detail={"code": "FILE_TOO_LARGE", "message": "파일 크기는 10MB를 초과할 수 없습니다."},
        )

    async with aiofiles.open(save_path, "wb") as f:
        await f.write(contents)

    return save_path


def delete_file(file_path: str) -> None:
    """저장된 파일 삭제. 파일이 없으면 무시."""
    if file_path and os.path.exists(file_path):
        os.remove(file_path)
