"""Add a LeetCode profile link.

Revision ID: 0006_about_leetcode
Revises: 0005_about_social
"""
from alembic import op
import sqlalchemy as sa

revision = "0006_about_leetcode"
down_revision = "0005_about_social"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("about", sa.Column("leetcode_url", sa.String(500), nullable=True))


def downgrade() -> None:
    op.drop_column("about", "leetcode_url")
