"""app/services/journey_service.py — CRUD for journey timeline milestones."""

from sqlalchemy.orm import Session

from app.models.journey import Journey
from app.schemas.journey import JourneyCreate, JourneyUpdate


def list_journey(db: Session) -> list[Journey]:
    return db.query(Journey).order_by(
        Journey.display_order.asc(), Journey.start_date.desc()
    ).all()


def get_journey_item(db: Session, journey_id: int) -> Journey | None:
    return db.get(Journey, journey_id)


def create_journey_item(db: Session, journey_in: JourneyCreate) -> Journey:
    item = Journey(**journey_in.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def update_journey_item(db: Session, item: Journey, journey_in: JourneyUpdate) -> Journey:
    for field, value in journey_in.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return item


def delete_journey_item(db: Session, item: Journey) -> None:
    db.delete(item)
    db.commit()
