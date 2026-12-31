"""
app/models/contact.py
Messages submitted through the public Contact form. Managed from the admin
inbox at /admin/messages (New / Read / Archived).
"""

import enum
from datetime import datetime, timezone

from sqlalchemy import DateTime, Enum, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class MessageStatus(str, enum.Enum):
    NEW = "new"
    READ = "read"
    ARCHIVED = "archived"


class Contact(Base):
    __tablename__ = "contact_messages"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    subject: Mapped[str] = mapped_column(String(255), nullable=True)
    message: Mapped[str] = mapped_column(Text, nullable=False)

    status: Mapped[MessageStatus] = mapped_column(
        Enum(MessageStatus, values_callable=lambda values: [item.value for item in values]), default=MessageStatus.NEW, nullable=False
    )

    # Basic spam-guard metadata
    ip_address: Mapped[str] = mapped_column(String(64), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )

    def __repr__(self) -> str:
        return f"<Contact id={self.id} email={self.email!r} status={self.status}>"
