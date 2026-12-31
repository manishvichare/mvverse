"""app/routes/contact.py — POST /api/contact, GET /api/admin/messages."""

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.config.security import get_current_user
from app.models.contact import MessageStatus
from app.schemas.contact import ContactCreate, ContactOut, ContactStatusUpdate
from app.services.contact_service import (
    create_message,
    delete_message,
    get_message,
    list_messages,
    update_message_status,
)
from app.utils.spam_guard import check_rate_limit, check_spam_content, get_client_ip
from app.services.email_notifications import notifications_configured, send_contact_notification

# Public router — mount at prefix="/api/contact" in main.py
router = APIRouter()

# Admin router — mount at prefix="/api/admin/messages" in main.py
admin_router = APIRouter()


@router.post("", response_model=ContactOut, status_code=status.HTTP_201_CREATED)
def submit_contact_message(
    message_in: ContactCreate,
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    """Public contact form submission — POST /api/contact."""
    ip = get_client_ip(request)
    check_rate_limit(ip)
    check_spam_content(message_in.message, message_in.subject or "")
    message = create_message(db, message_in, ip_address=ip)
    if notifications_configured():
        background_tasks.add_task(
            send_contact_notification, message_in.name, str(message_in.email),
            message_in.subject, message_in.message,
        )
    return message


@admin_router.get("", response_model=list[ContactOut])
def get_messages(
    status_filter: MessageStatus | None = None,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Admin inbox — GET /api/admin/messages, optionally filtered by status."""
    return list_messages(db, status=status_filter)


@admin_router.put("/{message_id}", response_model=ContactOut)
def update_message(
    message_id: int,
    status_in: ContactStatusUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    message = get_message(db, message_id)
    if not message:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")
    return update_message_status(db, message, status_in.status)


@admin_router.delete("/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_message(
    message_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    message = get_message(db, message_id)
    if not message:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")
    delete_message(db, message)
