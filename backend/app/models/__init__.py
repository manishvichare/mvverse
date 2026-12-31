"""
app/models/__init__.py
Re-exports every model so `from app import models` (or importing this
package) registers all tables with SQLAlchemy's Base metadata — this is
what main.py uses for Base.metadata.create_all(engine).
"""

from app.models.about import About
from app.models.achievement import Achievement
from app.models.blog import Blog
from app.models.blog_comment import BlogComment
from app.models.contact import Contact, MessageStatus
from app.models.journey import Journey
from app.models.project import Project
from app.models.skill import Skill
from app.models.user import User

__all__ = [
    "User",
    "About",
    "Project",
    "Blog",
    "BlogComment",
    "Skill",
    "Achievement",
    "Journey",
    "Contact",
    "MessageStatus",
]
