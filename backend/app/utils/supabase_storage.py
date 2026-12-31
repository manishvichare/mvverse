"""Native Supabase Storage REST transport for portfolio files."""
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

from fastapi import HTTPException

from app.config.settings import settings


def _request(path: str, data: bytes | None = None, content_type: str | None = None):
    if not settings.SUPABASE_URL or not settings.SUPABASE_SECRET_KEY:
        raise HTTPException(status_code=503, detail="Cloud storage is not configured")
    headers = {"apikey": settings.SUPABASE_SECRET_KEY}
    if content_type:
        headers["Content-Type"] = content_type
    request = Request(
        settings.SUPABASE_URL.rstrip("/") + "/storage/v1/" + path,
        data=data,
        headers=headers,
        method="POST" if data is not None else "GET",
    )
    try:
        with urlopen(request, timeout=30) as response:
            return response.read(), response.headers.get("Content-Type", "application/octet-stream")
    except HTTPError as exc:
        if exc.code == 404:
            raise HTTPException(status_code=404, detail="File not found") from exc
        raise HTTPException(status_code=502, detail="Cloud storage request failed") from exc
    except (URLError, TimeoutError) as exc:
        raise HTTPException(status_code=502, detail="Cloud storage is unavailable") from exc


def _object_path(key: str) -> str:
    return quote(settings.SUPABASE_BUCKET, safe="") + "/" + quote(key, safe="/")


def upload(key: str, data: bytes, content_type: str) -> str:
    _request("object/" + _object_path(key), data, content_type)
    return "/api/uploads/files/" + key


def download(key: str) -> tuple[bytes, str]:
    return _request("object/authenticated/" + _object_path(key))
