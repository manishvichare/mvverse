"""Add Instagram and YouTube profile links.

Revision ID: 0005_about_social
Revises: 0004_about_timeline
"""
from alembic import op
import sqlalchemy as sa

revision = "0005_about_social"
down_revision = "0004_about_timeline"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("about", sa.Column("instagram_url", sa.String(500), nullable=True))
    op.add_column("about", sa.Column("youtube_url", sa.String(500), nullable=True))


def downgrade() -> None:
    op.drop_column("about", "youtube_url")
    op.drop_column("about", "instagram_url")
