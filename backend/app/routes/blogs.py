"""app/routes/blogs.py — GET / POST / PUT / DELETE /api/blogs."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.config.security import get_current_user
from app.schemas.blog import BlogCreate, BlogOut, BlogUpdate
from app.services.blog_service import (
    create_blog,
    delete_blog,
    get_blog,
    get_blog_by_slug,
    list_blogs,
    update_blog,
)

router = APIRouter()


@router.get("", response_model=list[BlogOut])
def get_blogs(published: bool = True, db: Session = Depends(get_db)):
    """Public callers pass published=true (default); admin dashboard passes published=false."""
    return list_blogs(db, published_only=published)


@router.get("/slug/{slug}", response_model=BlogOut)
def get_blog_by_slug_route(slug: str, db: Session = Depends(get_db)):
    """Public post page: GET /api/blogs/slug/{slug} → renders at /blog/{slug}."""
    blog = get_blog_by_slug(db, slug)
    if not blog:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    return blog


@router.get("/{blog_id}", response_model=BlogOut)
def get_blog_by_id(blog_id: int, db: Session = Depends(get_db)):
    blog = get_blog(db, blog_id)
    if not blog:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    return blog


@router.post("", response_model=BlogOut, status_code=status.HTTP_201_CREATED)
def create_new_blog(
    blog_in: BlogCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return create_blog(db, blog_in)


@router.put("/{blog_id}", response_model=BlogOut)
def update_existing_blog(
    blog_id: int,
    blog_in: BlogUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    blog = get_blog(db, blog_id)
    if not blog:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    return update_blog(db, blog, blog_in)


@router.delete("/{blog_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_blog(
    blog_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    blog = get_blog(db, blog_id)
    if not blog:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    delete_blog(db, blog)
