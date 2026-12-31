"""
app/models/achievement.py
Achievement / certification records — awards, certifications, competition
results, etc.
"""

from datetime import date, datetime, timezone

from sqlalchemy import Boolean, Date, DateTime, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class Achievement(Base):
    __tablename__ = "achievements"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    issuer: Mapped[str] = mapped_column(String(255), nullable=True)  # e.g. "AWS", "Coursera"
    description: Mapped[str] = mapped_column(Text, nullable=True)

    certificate_url: Mapped[str] = mapped_column(String(500), nullable=True)
    certificate_image_url: Mapped[str] = mapped_column(String(500), nullable=True)

    issued_on: Mapped[date] = mapped_column(Date, nullable=True)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    def __repr__(self) -> str:
        return f"<Achievement id={self.id} title={self.title!r}>"
