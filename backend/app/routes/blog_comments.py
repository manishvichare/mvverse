from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.config.security import get_current_user
from app.models.blog import Blog
from app.models.blog_comment import BlogComment
from app.schemas.blog_comment import AdminCommentOut, CommentCreate, CommentOut, CommentUpdate
from app.utils.spam_guard import check_rate_limit, check_spam_content

router = APIRouter()
admin_router = APIRouter()


def published_blog(db: Session, slug: str) -> Blog:
    blog = db.scalar(select(Blog).where(Blog.slug == slug, Blog.is_published.is_(True)))
    if not blog:
        raise HTTPException(status_code=404, detail="Post not found")
    return blog


@router.get("/{slug}/comments", response_model=list[CommentOut])
def list_public_comments(slug: str, db: Session = Depends(get_db)):
    blog = published_blog(db, slug)
    return db.scalars(
        select(BlogComment)
        .where(BlogComment.blog_id == blog.id, BlogComment.approved.is_(True))
        .order_by(BlogComment.created_at.desc(), BlogComment.id.desc())
    ).all()


@router.post("/{slug}/comments", response_model=CommentOut, status_code=status.HTTP_201_CREATED)
def submit_comment(slug: str, data: CommentCreate, request: Request, db: Session = Depends(get_db)):
    blog = published_blog(db, slug)
    # Use the server's client address. Configure trusted proxies at deployment.
    check_rate_limit(request.client.host if request.client else "unknown")
    check_spam_content(data.text, data.name)
    comment = BlogComment(blog_id=blog.id, name=data.name, text=data.text, approved=False)
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment


def admin_output(comment: BlogComment, title: str) -> AdminCommentOut:
    return AdminCommentOut.model_validate({
        "id": comment.id, "blog_id": comment.blog_id, "name": comment.name,
        "text": comment.text, "approved": comment.approved,
        "created_at": comment.created_at, "blog_title": title,
    })


@admin_router.get("", response_model=list[AdminCommentOut])
def list_admin_comments(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    rows = db.execute(
        select(BlogComment, Blog.title).join(Blog, Blog.id == BlogComment.blog_id)
        .order_by(BlogComment.approved, BlogComment.created_at.desc())
    ).all()
    return [admin_output(comment, title) for comment, title in rows]


@admin_router.put("/{comment_id}", response_model=AdminCommentOut)
def moderate_comment(comment_id: int, data: CommentUpdate, db: Session = Depends(get_db),
                     current_user=Depends(get_current_user)):
    comment = db.get(BlogComment, comment_id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    comment.approved = data.approved
    db.commit()
    db.refresh(comment)
    blog = db.get(Blog, comment.blog_id)
    return admin_output(comment, blog.title if blog else "Deleted post")


@admin_router.delete("/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(comment_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    comment = db.get(BlogComment, comment_id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    db.delete(comment)
    db.commit()
