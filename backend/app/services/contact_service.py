"""app/services/contact_service.py — create + manage contact form messages."""

from sqlalchemy.orm import Session

from app.models.contact import Contact, MessageStatus
from app.schemas.contact import ContactCreate


def list_messages(db: Session, status: MessageStatus | None = None) -> list[Contact]:
    query = db.query(Contact)
    if status:
        query = query.filter(Contact.status == status)
    return query.order_by(Contact.created_at.desc()).all()


def get_message(db: Session, message_id: int) -> Contact | None:
    return db.get(Contact, message_id)


def create_message(db: Session, message_in: ContactCreate, ip_address: str | None = None) -> Contact:
    message = Contact(**message_in.model_dump(), ip_address=ip_address)
    db.add(message)
    db.commit()
    db.refresh(message)
    return message


def update_message_status(db: Session, message: Contact, status: MessageStatus) -> Contact:
    message.status = status
    db.commit()
    db.refresh(message)
    return message


def delete_message(db: Session, message: Contact) -> None:
    db.delete(message)
    db.commit()
