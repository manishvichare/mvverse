"""
app/utils/spam_guard.py
Basic rate-limit and spam checks for the public contact form. In-memory —
fine for a single-instance deploy; swap for Redis if you scale to
multiple workers.
"""

import time

from fastapi import HTTPException, Request, status

RATE_LIMIT_WINDOW_SECONDS = 60
RATE_LIMIT_MAX_REQUESTS = 3
SPAM_KEYWORDS = {"viagra", "casino", "crypto giveaway", "click here now"}

_submission_log: dict[str, list[float]] = {}


def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def check_rate_limit(ip: str) -> None:
    now = time.time()
    history = _submission_log.setdefault(ip, [])

    # Drop timestamps outside the window
    _submission_log[ip] = [t for t in history if now - t < RATE_LIMIT_WINDOW_SECONDS]

    if len(_submission_log[ip]) >= RATE_LIMIT_MAX_REQUESTS:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many messages sent — please try again in a minute.",
        )

    _submission_log[ip].append(now)


def check_spam_content(message: str, subject: str = "") -> None:
    text = f"{subject} {message}".lower()
    if any(keyword in text for keyword in SPAM_KEYWORDS):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message flagged as spam.",
        )
