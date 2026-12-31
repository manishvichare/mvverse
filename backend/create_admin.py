"""Create an MVVerse owner account with a local password prompt."""
from getpass import getpass

from app.config.database import SessionLocal
from app.schemas.user import UserCreate
from app.services.user_service import create_user


def main():
    email = input("Admin email: ").strip()
    name = input("Full name: ").strip()
    password = getpass("New password: ")
    if password != getpass("Confirm password: "):
        raise SystemExit("Passwords did not match. No account created.")
    db = SessionLocal()
    try:
        create_user(db, UserCreate(email=email, password=password, full_name=name))
        print("Admin account created.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
