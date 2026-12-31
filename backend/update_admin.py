"""Update the single MVVerse owner account through a local prompt."""
from getpass import getpass

from pydantic import EmailStr, TypeAdapter
from sqlalchemy import select

from app.config.database import SessionLocal
from app.config.security import hash_password
from app.models.user import User


def main():
    email = TypeAdapter(EmailStr).validate_python(input("New admin email: ").strip())
    password = getpass("New password: ")
    if len(password.encode("utf-8")) > 72 or not password:
        raise SystemExit("Use a nonempty password of at most 72 UTF-8 bytes.")
    if password != getpass("Confirm password: "):
        raise SystemExit("Passwords did not match. Nothing changed.")
    with SessionLocal.begin() as db:
        users = db.scalars(select(User)).all()
        if len(users) != 1:
            raise SystemExit("Expected exactly one admin account. Nothing changed.")
        users[0].email = email
        users[0].hashed_password = hash_password(password)
    print("Admin email and password updated.")


if __name__ == "__main__":
    main()
