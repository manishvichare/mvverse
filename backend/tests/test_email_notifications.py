import unittest
from types import SimpleNamespace
from unittest.mock import patch

from pydantic import SecretStr

from app.services import email_notifications


class EmailNotificationTest(unittest.TestCase):
    def setUp(self):
        self.config = SimpleNamespace(
            SMTP_HOST="smtp.gmail.com", SMTP_PORT=587, SMTP_EMAIL="owner@example.com",
            SMTP_APP_PASSWORD=SecretStr("test app password"), NOTIFICATION_EMAIL="owner@example.com",
        )
        self.settings_patch = patch.object(email_notifications, "settings", self.config)
        self.settings_patch.start()
        self.addCleanup(self.settings_patch.stop)

    @patch("app.services.email_notifications.smtplib.SMTP")
    def test_sends_with_tls_and_reply_to(self, smtp):
        email_notifications.send_contact_notification("Reader", "reader@example.com", "Hello", "A message")
        connection = smtp.return_value.__enter__.return_value
        smtp.assert_called_once_with("smtp.gmail.com", 587, timeout=10)
        connection.starttls.assert_called_once()
        connection.login.assert_called_once_with("owner@example.com", "testapppassword")
        mail = connection.send_message.call_args.args[0]
        self.assertEqual(mail["Reply-To"], "reader@example.com")
        self.assertEqual(mail["To"], "owner@example.com")
        self.assertIn("A message", mail.get_content())

    @patch("app.services.email_notifications.smtplib.SMTP")
    def test_unconfigured_does_not_connect(self, smtp):
        self.config.SMTP_APP_PASSWORD = SecretStr("")
        email_notifications.send_contact_notification("Reader", "reader@example.com", None, "Hi")
        smtp.assert_not_called()

    @patch("app.services.email_notifications.smtplib.SMTP", side_effect=OSError)
    def test_delivery_failure_does_not_raise(self, smtp):
        with self.assertLogs("app.services.email_notifications", level="WARNING"):
            email_notifications.send_contact_notification("Reader", "reader@example.com", None, "Hi")


if __name__ == "__main__":
    unittest.main()
