"""app/schemas/project.py — Pydantic shapes for portfolio projects."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ProjectBase(BaseModel):
    title: str
    description: str | None = None
    short_description: str | None = None
    cover_image_url: str | None = None
    demo_url: str | None = None
    repo_url: str | None = None
    tech_stack: str | None = None
    is_featured: bool = False
    display_order: int = 0


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    short_description: str | None = None
    cover_image_url: str | None = None
    demo_url: str | None = None
    repo_url: str | None = None
    tech_stack: str | None = None
    is_featured: bool | None = None
    display_order: int | None = None


class ProjectOut(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
