"""app/schemas/contact.py — Pydantic shapes for contact form messages."""

from datetime import datetime

from pydantic import BaseModel, EmailStr, ConfigDict

from app.models.contact import MessageStatus


class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    subject: str | None = None
    message: str


class ContactStatusUpdate(BaseModel):
    status: MessageStatus


class ContactOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    subject: str | None = None
    message: str
    status: MessageStatus
    created_at: datetime
