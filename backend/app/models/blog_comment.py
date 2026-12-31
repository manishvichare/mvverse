from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, DDL, ForeignKey, String, Text, event
from sqlalchemy.orm import Mapped, mapped_column

from app.config.database import Base


class BlogComment(Base):
    __tablename__ = "blog_comments"

    id: Mapped[int] = mapped_column(primary_key=True)
    blog_id: Mapped[int] = mapped_column(ForeignKey("blogs.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    text: Mapped[str] = mapped_column(Text, nullable=False)
    approved: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )


# Startup create_all can create this table before migrations run. Keep the
# Supabase REST API from exposing pending comments in that case as well.
event.listen(
    BlogComment.__table__, "after_create",
    DDL("ALTER TABLE blog_comments ENABLE ROW LEVEL SECURITY").execute_if(dialect="postgresql"),
)
