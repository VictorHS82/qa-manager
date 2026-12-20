from pathlib import Path
from uuid import uuid4
from fastapi import HTTPException, UploadFile
from app.config import settings

ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".txt", ".log"}


async def save_evidence(file: UploadFile) -> str:
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Invalid evidence file type. Allowed: png, jpg, jpeg, txt, log.")

    content = await file.read()
    if len(content) > settings.max_upload_size:
        raise HTTPException(status_code=400, detail="Evidence file exceeds the 5 MB size limit.")

    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}{suffix}"
    (upload_dir / filename).write_bytes(content)
    return f"/uploads/evidences/{filename}"
