"""app/services/blog_service.py — CRUD for blog posts."""

from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.blog import Blog
from app.schemas.blog import BlogCreate, BlogUpdate
from app.utils.reading_time import estimate_reading_time
from app.utils.slugify import unique_slug


def list_blogs(db: Session, published_only: bool = False) -> list[Blog]:
    query = db.query(Blog)
    if published_only:
        query = query.filter(Blog.is_published.is_(True))
    return query.order_by(Blog.created_at.desc()).all()


def get_blog(db: Session, blog_id: int) -> Blog | None:
    return db.get(Blog, blog_id)


def get_blog_by_slug(db: Session, slug: str) -> Blog | None:
    return db.query(Blog).filter(Blog.slug == slug).first()


def create_blog(db: Session, blog_in: BlogCreate) -> Blog:
    data = blog_in.model_dump()
    slug = unique_slug(db, data["title"])
    reading_time = estimate_reading_time(data["content"])

    blog = Blog(**data, slug=slug, reading_time_minutes=reading_time)
    if blog.is_published:
        blog.published_at = datetime.now(timezone.utc)

    db.add(blog)
    db.commit()
    db.refresh(blog)
    return blog


def update_blog(db: Session, blog: Blog, blog_in: BlogUpdate) -> Blog:
    data = blog_in.model_dump(exclude_unset=True)

    # Re-slug if the title changed
    if "title" in data and data["title"] != blog.title:
        blog.slug = unique_slug(db, data["title"], exclude_id=blog.id)

    # Recompute reading time if content changed
    if "content" in data:
        blog.reading_time_minutes = estimate_reading_time(data["content"])

    # Stamp published_at the first time a post goes live
    if data.get("is_published") and not blog.is_published:
        blog.published_at = datetime.now(timezone.utc)

    for field, value in data.items():
        setattr(blog, field, value)

    db.commit()
    db.refresh(blog)
    return blog


def delete_blog(db: Session, blog: Blog) -> None:
    db.delete(blog)
    db.commit()
