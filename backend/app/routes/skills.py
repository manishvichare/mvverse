"""app/routes/skills.py — GET / POST / PUT / DELETE /api/skills."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.config.security import get_current_user
from app.schemas.skill import SkillCreate, SkillOut, SkillUpdate
from app.services.skill_service import (
    create_skill,
    delete_skill,
    get_skill,
    list_skills,
    update_skill,
)

router = APIRouter()


@router.get("", response_model=list[SkillOut])
def get_skills(category: str | None = None, db: Session = Depends(get_db)):
    return list_skills(db, category=category)


@router.get("/{skill_id}", response_model=SkillOut)
def get_skill_by_id(skill_id: int, db: Session = Depends(get_db)):
    skill = get_skill(db, skill_id)
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found")
    return skill


@router.post("", response_model=SkillOut, status_code=status.HTTP_201_CREATED)
def create_new_skill(
    skill_in: SkillCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return create_skill(db, skill_in)


@router.put("/{skill_id}", response_model=SkillOut)
def update_existing_skill(
    skill_id: int,
    skill_in: SkillUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    skill = get_skill(db, skill_id)
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found")
    return update_skill(db, skill, skill_in)


@router.delete("/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_skill(
    skill_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    skill = get_skill(db, skill_id)
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found")
    delete_skill(db, skill)
