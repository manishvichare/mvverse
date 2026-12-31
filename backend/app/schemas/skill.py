"""app/schemas/skill.py — Pydantic shapes for skills."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class SkillBase(BaseModel):
    name: str
    category: str
    icon: str | None = None
    proficiency: int | None = None
    display_order: int = 0


class SkillCreate(SkillBase):
    pass


class SkillUpdate(BaseModel):
    name: str | None = None
    category: str | None = None
    icon: str | None = None
    proficiency: int | None = None
    display_order: int | None = None


class SkillOut(SkillBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
