"""Add moderated blog comments.

Revision ID: 0002_blog_comments
Revises: 0001_initial
"""
from alembic import context, op
import sqlalchemy as sa

revision = "0002_blog_comments"
down_revision = "0001_initial"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # The existing application also creates tables on startup. Preserve any
    # comments already submitted if that happened before this migration ran.
    inspector = None if context.is_offline_mode() else sa.inspect(op.get_bind())
    if inspector is None or not inspector.has_table("blog_comments"):
        op.create_table(
            "blog_comments",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("blog_id", sa.Integer(), sa.ForeignKey("blogs.id", ondelete="CASCADE"), nullable=False),
            sa.Column("name", sa.String(100), nullable=False),
            sa.Column("text", sa.Text(), nullable=False),
            sa.Column("approved", sa.Boolean(), nullable=False, server_default=sa.false()),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        )
        op.create_index("ix_blog_comments_blog_id", "blog_comments", ["blog_id"])
    elif "ix_blog_comments_blog_id" not in {index["name"] for index in inspector.get_indexes("blog_comments")}:
        op.create_index("ix_blog_comments_blog_id", "blog_comments", ["blog_id"])


def downgrade() -> None:
    op.drop_index("ix_blog_comments_blog_id", table_name="blog_comments")
    op.drop_table("blog_comments")
