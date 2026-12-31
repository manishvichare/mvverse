"""
app/utils/slugify.py
Turns a blog title into a URL-safe, unique slug for /blog/{slug}.
"""

import re

from sqlalchemy.orm import Session

from app.models.blog import Blog


def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)      # strip punctuation
    text = re.sub(r"[\s_]+", "-", text)       # spaces/underscores -> hyphen
    text = re.sub(r"-+", "-", text)           # collapse repeated hyphens
    return text.strip("-")


def unique_slug(db: Session, title: str, exclude_id: int | None = None) -> str:
    """
    Generates a slug from the title and appends -2, -3, ... if it already
    exists (excluding the current post's own id when updating).
    """
    base = slugify(title)
    candidate = base
    counter = 2

    while True:
        query = db.query(Blog).filter(Blog.slug == candidate)
        if exclude_id is not None:
            query = query.filter(Blog.id != exclude_id)
        if not query.first():
            return candidate
        candidate = f"{base}-{counter}"
        counter += 1
