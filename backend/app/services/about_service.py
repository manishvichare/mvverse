"""app/services/about_service.py — DB work for the one-row About/Profile."""

from sqlalchemy.orm import Session

from app.models.about import About
from app.schemas.about import AboutUpdate


def get_about(db: Session) -> About | None:
    return db.query(About).first()


def upsert_about(db: Session, about_in: AboutUpdate) -> About:
    """Creates the single About row if it doesn't exist yet, else updates it."""
    about = get_about(db)
    data = about_in.model_dump(exclude_unset=True)

    if about is None:
        about = About(**data)
        db.add(about)
    else:
        for field, value in data.items():
            setattr(about, field, value)

    db.commit()
    db.refresh(about)
    return about
