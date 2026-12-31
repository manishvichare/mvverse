"""app/schemas/about.py — Pydantic shapes for the one-row About/Profile."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AboutBase(BaseModel):
    full_name: str
    tagline: str | None = None
    bio: str | None = None
    education: str | None = None
    currently_learning: str | None = None
    interests: str | None = None
    goals: str | None = None
    profile_image_url: str | None = None
    resume_url: str | None = None
    email: str | None = None
    github_url: str | None = None
    linkedin_url: str | None = None
    leetcode_url: str | None = None
    instagram_url: str | None = None
    youtube_url: str | None = None
    twitter_url: str | None = None
    website_url: str | None = None


class AboutUpdate(AboutBase):
    full_name: str | None = None  # all fields optional on PUT


class AboutOut(AboutBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    updated_at: datetime
