"""app/services/achievement_service.py — CRUD for achievements/certifications."""

from sqlalchemy.orm import Session

from app.models.achievement import Achievement
from app.schemas.achievement import AchievementCreate, AchievementUpdate


def list_achievements(db: Session, featured_only: bool = False) -> list[Achievement]:
    query = db.query(Achievement)
    if featured_only:
        query = query.filter(Achievement.is_featured.is_(True))
    return query.order_by(Achievement.issued_on.desc()).all()


def get_achievement(db: Session, achievement_id: int) -> Achievement | None:
    return db.get(Achievement, achievement_id)


def create_achievement(db: Session, achievement_in: AchievementCreate) -> Achievement:
    achievement = Achievement(**achievement_in.model_dump())
    db.add(achievement)
    db.commit()
    db.refresh(achievement)
    return achievement


def update_achievement(
    db: Session, achievement: Achievement, achievement_in: AchievementUpdate
) -> Achievement:
    for field, value in achievement_in.model_dump(exclude_unset=True).items():
        setattr(achievement, field, value)
    db.commit()
    db.refresh(achievement)
    return achievement


def delete_achievement(db: Session, achievement: Achievement) -> None:
    db.delete(achievement)
    db.commit()
