"""app/routes/analytics.py — GET /api/admin/analytics."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.config.security import get_current_user
from app.models.blog import Blog
from app.models.contact import Contact, MessageStatus
from app.models.project import Project

router = APIRouter()


@router.get("")
def get_analytics(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    Lightweight counts for the admin dashboard Overview page.
    Swap in real visitor/page-view tracking (e.g. a page_views table or a
    third-party analytics API) as the project grows.
    """
    return {
        "total_projects": db.query(Project).count(),
        "total_blogs": db.query(Blog).count(),
        "published_blogs": db.query(Blog).filter(Blog.is_published.is_(True)).count(),
        "new_messages": db.query(Contact).filter(Contact.status == MessageStatus.NEW).count(),
        "total_messages": db.query(Contact).count(),
    }
