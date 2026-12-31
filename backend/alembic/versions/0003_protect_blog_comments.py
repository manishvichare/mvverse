"""Protect comments from direct unauthenticated database API access.

Revision ID: 0003_protect_comments
Revises: 0002_blog_comments
"""
from alembic import op

revision = "0003_protect_comments"
down_revision = "0002_blog_comments"
branch_labels = None
depends_on = None


def upgrade() -> None:
    if op.get_bind().dialect.name == "postgresql":
        # The backend connects as the table owner. No public policies are
        # granted, so browser clients must use the FastAPI endpoints.
        op.execute("ALTER TABLE blog_comments ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    if op.get_bind().dialect.name == "postgresql":
        op.execute("ALTER TABLE blog_comments DISABLE ROW LEVEL SECURITY")
