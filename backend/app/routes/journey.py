"""app/routes/journey.py — GET / POST / PUT / DELETE /api/journey."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.config.security import get_current_user
from app.schemas.journey import JourneyCreate, JourneyOut, JourneyUpdate
from app.services.journey_service import (
    create_journey_item,
    delete_journey_item,
    get_journey_item,
    list_journey,
    update_journey_item,
)

router = APIRouter()


@router.get("", response_model=list[JourneyOut])
def get_journey(db: Session = Depends(get_db)):
    return list_journey(db)


@router.get("/{journey_id}", response_model=JourneyOut)
def get_journey_by_id(journey_id: int, db: Session = Depends(get_db)):
    item = get_journey_item(db, journey_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Journey item not found")
    return item


@router.post("", response_model=JourneyOut, status_code=status.HTTP_201_CREATED)
def create_new_journey_item(
    journey_in: JourneyCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return create_journey_item(db, journey_in)


@router.put("/{journey_id}", response_model=JourneyOut)
def update_existing_journey_item(
    journey_id: int,
    journey_in: JourneyUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    item = get_journey_item(db, journey_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Journey item not found")
    return update_journey_item(db, item, journey_in)


@router.delete("/{journey_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_journey_item(
    journey_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    item = get_journey_item(db, journey_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Journey item not found")
    delete_journey_item(db, item)
