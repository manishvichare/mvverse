"""Authenticated endpoints for uploading portfolio images and PDF documents."""

from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile
from fastapi.responses import StreamingResponse

from app.config.security import get_current_user
from app.config.settings import settings
from app.utils.file_upload import _s3_client, save_upload

router = APIRouter()


@router.get("/files/{folder}/{filename}")
def serve_cloud_file(folder: str, filename: str):
    """Serve portfolio files through the API when using private object storage."""
    import re
    if settings.STORAGE_DRIVER not in {"s3", "supabase"} or folder not in {"images", "documents"}:
        raise HTTPException(status_code=404, detail="File not found")
    if not re.fullmatch(r"[a-f0-9]{32}\.[a-zA-Z0-9]+", filename):
        raise HTTPException(status_code=404, detail="File not found")
    if settings.STORAGE_DRIVER == "supabase":
        from app.utils import supabase_storage

        data, content_type = supabase_storage.download(f"{folder}/{filename}")
        return StreamingResponse(iter([data]), media_type=content_type)

    from botocore.exceptions import ClientError
    try:
        obj = _s3_client().get_object(Bucket=settings.S3_BUCKET, Key=f"{folder}/{filename}")
    except ClientError as exc:
        if exc.response.get("Error", {}).get("Code") in {"NoSuchKey", "404", "NotFound"}:
            raise HTTPException(status_code=404, detail="File not found") from exc
        raise

    def chunks():
        body = obj["Body"]
        try:
            yield from body.iter_chunks(chunk_size=64 * 1024)
        finally:
            body.close()

    return StreamingResponse(chunks(), media_type=obj.get("ContentType", "application/octet-stream"))


def _public_url(request: Request, path: str) -> str:
    if path.startswith(("https://", "http://")):
        return path
    if settings.PUBLIC_API_BASE_URL:
        return settings.PUBLIC_API_BASE_URL.rstrip("/") + path
    """Return an absolute URL so the Next.js frontend can display the upload."""
    return f"{str(request.base_url).rstrip('/')}{path}"


@router.post("/image")
def upload_image(
    request: Request,
    file: UploadFile,
    current_user=Depends(get_current_user),
):
    path = save_upload(file, subfolder="images")
    return {"url": _public_url(request, path)}


@router.post("/document")
def upload_document(
    request: Request,
    file: UploadFile,
    current_user=Depends(get_current_user),
):
    path = save_upload(file, subfolder="documents", is_document=True)
    return {"url": _public_url(request, path)}
