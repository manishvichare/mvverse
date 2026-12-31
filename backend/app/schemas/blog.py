"""app/schemas/blog.py — Pydantic shapes for blog posts."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class BlogBase(BaseModel):
    title: str
    excerpt: str | None = None
    content: str
    cover_image_url: str | None = None
    tags: str | None = None
    is_published: bool = False


class BlogCreate(BlogBase):
    pass


class BlogUpdate(BaseModel):
    title: str | None = None
    excerpt: str | None = None
    content: str | None = None
    cover_image_url: str | None = None
    tags: str | None = None
    is_published: bool | None = None


class BlogOut(BlogBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    reading_time_minutes: int
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
