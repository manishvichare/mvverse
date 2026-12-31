"""Add structured About and timeline details.

Revision ID: 0004_about_timeline
Revises: 0003_protect_comments
"""
from alembic import op
import sqlalchemy as sa

revision = "0004_about_timeline"
down_revision = "0003_protect_comments"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("about", sa.Column("currently_learning", sa.Text(), nullable=True))
    op.add_column("about", sa.Column("interests", sa.Text(), nullable=True))
    op.add_column("journey", sa.Column("category", sa.String(30), nullable=True))
    op.add_column("journey", sa.Column("semester", sa.String(100), nullable=True))
    op.add_column("journey", sa.Column("graduation_year", sa.Integer(), nullable=True))
    op.add_column("journey", sa.Column("image_url", sa.String(500), nullable=True))
    op.add_column("journey", sa.Column("certificate_url", sa.String(500), nullable=True))


def downgrade() -> None:
    for column in ("certificate_url", "image_url", "graduation_year", "semester", "category"):
        op.drop_column("journey", column)
    op.drop_column("about", "interests")
    op.drop_column("about", "currently_learning")
