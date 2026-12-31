"""
app/utils/file_upload.py
Validates an uploaded file's type/size, saves it to disk (or swap for
object storage in production), and returns the public URL to store on
the record (e.g. Project.cover_image_url).
"""

import uuid
from functools import lru_cache
from pathlib import Path

from fastapi import HTTPException, UploadFile, status

from app.config.settings import settings

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
ALLOWED_DOCUMENT_TYPES = {"application/pdf"}


@lru_cache
def _s3_client():
    import boto3

    return boto3.client(
        "s3",
        region_name=settings.S3_REGION,
        endpoint_url=settings.S3_ENDPOINT_URL or None,
    )


def _cloud_upload(file: UploadFile, key: str) -> str:
    if not settings.S3_BUCKET:
        raise RuntimeError("S3_BUCKET must be configured")
    _s3_client().upload_fileobj(
        file.file,
        settings.S3_BUCKET,
        key,
        ExtraArgs={"ContentType": file.content_type},
    )
    if settings.S3_PUBLIC_BASE_URL:
        return f"{settings.S3_PUBLIC_BASE_URL.rstrip('/')}/{key}"
    return f"/api/uploads/files/{key}"


def _validate(file: UploadFile, allowed_types: set[str]) -> None:
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type: {file.content_type}",
        )

    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    file.file.seek(0, 2)  # seek to end
    size = file.file.tell()
    file.file.seek(0)  # rewind for saving
    if size > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large — max {settings.MAX_UPLOAD_SIZE_MB}MB",
        )


def save_upload(file: UploadFile, subfolder: str = "images", is_document: bool = False) -> str:
    """
    Validates and saves an uploaded file. Returns the URL to store on the record,
    e.g. "/uploads/images/3f9c1e2a.png".
    """
    allowed = ALLOWED_DOCUMENT_TYPES if is_document else ALLOWED_IMAGE_TYPES
    _validate(file, allowed)

    ext = Path(file.filename or "").suffix.lower()
    filename = f"{uuid.uuid4().hex}{ext}"
    key = f"{subfolder}/{filename}"
    if settings.STORAGE_DRIVER == "s3":
        return _cloud_upload(file, key)
    if settings.STORAGE_DRIVER == "supabase":
        from app.utils import supabase_storage

        return supabase_storage.upload(key, file.file.read(), file.content_type)
    if settings.STORAGE_DRIVER != "local":
        raise RuntimeError("STORAGE_DRIVER must be local, s3 or supabase")

    upload_dir = Path(settings.UPLOAD_DIR) / subfolder
    upload_dir.mkdir(parents=True, exist_ok=True)
    destination = upload_dir / filename

    with destination.open("wb") as out_file:
        out_file.write(file.file.read())

    return f"/uploads/{subfolder}/{filename}"
