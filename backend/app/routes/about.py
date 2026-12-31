"""app/routes/about.py — GET / PUT /api/about."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.config.security import get_current_user
from app.schemas.about import AboutOut, AboutUpdate
from app.services.about_service import get_about, upsert_about

router = APIRouter()


@router.get("", response_model=AboutOut)
def read_about(db: Session = Depends(get_db)):
    about = get_about(db)
    if not about:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="About not set up yet")
    return about


@router.put("", response_model=AboutOut)
def update_about(
    about_in: AboutUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),  # admin-only
):
    return upsert_about(db, about_in)
