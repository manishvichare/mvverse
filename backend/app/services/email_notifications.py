"""Best-effort Gmail notifications for saved contact messages."""

import logging
import smtplib
import ssl
from email.message import EmailMessage

from app.config.settings import settings

logger = logging.getLogger(__name__)


def notifications_configured() -> bool:
    return bool(settings.SMTP_EMAIL.strip() and settings.SMTP_APP_PASSWORD.get_secret_value().strip()
                and settings.NOTIFICATION_EMAIL.strip())


def send_contact_notification(name: str, email: str, subject: str | None, message: str) -> None:
    if not notifications_configured():
        return

    try:
        mail = EmailMessage()
        mail["Subject"] = "MVVerse: New contact message"
        mail["From"] = settings.SMTP_EMAIL.strip()
        mail["To"] = settings.NOTIFICATION_EMAIL.strip()
        # The contact schema validates the visitor's email address.
        mail["Reply-To"] = email
        mail.set_content(
            f"Name: {name}\nEmail: {email}\nSubject: {subject or '(none)'}\n\n"
            f"{message}\n\nThis message is also available in MVVerse Admin > Messages."
        )
        password = "".join(settings.SMTP_APP_PASSWORD.get_secret_value().split())
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as smtp:
            smtp.starttls(context=ssl.create_default_context())
            smtp.login(settings.SMTP_EMAIL.strip(), password)
            smtp.send_message(mail)
    except Exception as exc:
        # Avoid logging credentials or visitor content. The message is already saved.
        logger.warning("Contact email notification failed (%s); message remains in the admin inbox.",
                       type(exc).__name__)
