"""
app/models/about.py
One-row profile table: bio, education, goals, social links.
There is only ever a single row here — the owner's About/Profile content
shown on the public About page.
"""

from datetime import datetime, timezone

from sqlalchemy import DateTime, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class About(Base):
    __tablename__ = "about"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    tagline: Mapped[str] = mapped_column(String(255), nullable=True)
    bio: Mapped[str] = mapped_column(Text, nullable=True)
    education: Mapped[str] = mapped_column(Text, nullable=True)
    currently_learning: Mapped[str] = mapped_column(Text, nullable=True)
    interests: Mapped[str] = mapped_column(Text, nullable=True)
    goals: Mapped[str] = mapped_column(Text, nullable=True)

    profile_image_url: Mapped[str] = mapped_column(String(500), nullable=True)
    resume_url: Mapped[str] = mapped_column(String(500), nullable=True)

    # Social / contact links
    email: Mapped[str] = mapped_column(String(255), nullable=True)
    github_url: Mapped[str] = mapped_column(String(500), nullable=True)
    linkedin_url: Mapped[str] = mapped_column(String(500), nullable=True)
    leetcode_url: Mapped[str] = mapped_column(String(500), nullable=True)
    instagram_url: Mapped[str] = mapped_column(String(500), nullable=True)
    youtube_url: Mapped[str] = mapped_column(String(500), nullable=True)
    twitter_url: Mapped[str] = mapped_column(String(500), nullable=True)
    website_url: Mapped[str] = mapped_column(String(500), nullable=True)

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    def __repr__(self) -> str:
        return f"<About id={self.id} full_name={self.full_name!r}>"
