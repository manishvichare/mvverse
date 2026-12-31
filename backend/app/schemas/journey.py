"""app/schemas/journey.py — Pydantic shapes for journey timeline milestones."""

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict

JourneyCategory = Literal["education", "hackathon", "experience"]


class JourneyBase(BaseModel):
    title: str
    organization: str | None = None
    description: str | None = None
    category: JourneyCategory | None = None
    semester: str | None = None
    graduation_year: int | None = None
    image_url: str | None = None
    certificate_url: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    is_ongoing: bool = False
    icon: str | None = None
    display_order: int = 0


class JourneyCreate(JourneyBase):
    pass


class JourneyUpdate(BaseModel):
    title: str | None = None
    organization: str | None = None
    description: str | None = None
    category: JourneyCategory | None = None
    semester: str | None = None
    graduation_year: int | None = None
    image_url: str | None = None
    certificate_url: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    is_ongoing: bool | None = None
    icon: str | None = None
    display_order: int | None = None


class JourneyOut(JourneyBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
