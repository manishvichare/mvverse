"""app/routes/achievements.py — GET / POST / PUT / DELETE /api/achievements."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.config.security import get_current_user
from app.schemas.achievement import AchievementCreate, AchievementOut, AchievementUpdate
from app.services.achievement_service import (
    create_achievement,
    delete_achievement,
    get_achievement,
    list_achievements,
    update_achievement,
)

router = APIRouter()


@router.get("", response_model=list[AchievementOut])
def get_achievements(featured: bool = False, db: Session = Depends(get_db)):
    return list_achievements(db, featured_only=featured)


@router.get("/{achievement_id}", response_model=AchievementOut)
def get_achievement_by_id(achievement_id: int, db: Session = Depends(get_db)):
    achievement = get_achievement(db, achievement_id)
    if not achievement:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Achievement not found")
    return achievement


@router.post("", response_model=AchievementOut, status_code=status.HTTP_201_CREATED)
def create_new_achievement(
    achievement_in: AchievementCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return create_achievement(db, achievement_in)


@router.put("/{achievement_id}", response_model=AchievementOut)
def update_existing_achievement(
    achievement_id: int,
    achievement_in: AchievementUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    achievement = get_achievement(db, achievement_id)
    if not achievement:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Achievement not found")
    return update_achievement(db, achievement, achievement_in)


@router.delete("/{achievement_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_achievement(
    achievement_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    achievement = get_achievement(db, achievement_id)
    if not achievement:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Achievement not found")
    delete_achievement(db, achievement)
