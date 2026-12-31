"""app/schemas/achievement.py — Pydantic shapes for achievements/certifications."""

from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class AchievementBase(BaseModel):
    title: str
    issuer: str | None = None
    description: str | None = None
    certificate_url: str | None = None
    certificate_image_url: str | None = None
    issued_on: date | None = None
    is_featured: bool = False


class AchievementCreate(AchievementBase):
    pass


class AchievementUpdate(BaseModel):
    title: str | None = None
    issuer: str | None = None
    description: str | None = None
    certificate_url: str | None = None
    certificate_image_url: str | None = None
    issued_on: date | None = None
    is_featured: bool | None = None


class AchievementOut(AchievementBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
