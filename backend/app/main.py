"""
app/main.py
Creates the FastAPI app, sets up CORS, creates DB tables on startup,
and mounts every resource router under /api.

Run locally:
    uvicorn app.main:app --reload
"""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config.database import Base, engine
from app.config.settings import settings

# Import models so their tables register on Base.metadata before create_all runs.
from app import models  # noqa: F401

# --- Routers -----------------------------------------------------------
from app.routes import (
    about,
    achievements,
    analytics,
    auth,
    blogs,
    blog_comments,
    contact,
    journey,
    projects,
    skills,
    uploads,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables if they don't exist yet.
    # For production, prefer Alembic migrations over create_all.
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown: nothing to clean up yet.


app = FastAPI(
    title=settings.APP_NAME,
    description="Manish Vichare — personal portfolio + blog backend API",
    version="1.0.0",
    lifespan=lifespan,
)

# --- CORS ----------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Static / uploaded files ----------------------------------------------
if settings.STORAGE_DRIVER == "local":
    Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# --- Routers ---------------------------------------------------------------
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(about.router, prefix="/api/about", tags=["about"])
app.include_router(projects.router, prefix="/api/projects", tags=["projects"])
app.include_router(blogs.router, prefix="/api/blogs", tags=["blogs"])
app.include_router(blog_comments.router, prefix="/api/blogs", tags=["blog-comments"])
app.include_router(blog_comments.admin_router, prefix="/api/admin/comments", tags=["admin-comments"])
app.include_router(skills.router, prefix="/api/skills", tags=["skills"])
app.include_router(achievements.router, prefix="/api/achievements", tags=["achievements"])
app.include_router(journey.router, prefix="/api/journey", tags=["journey"])
app.include_router(contact.router, prefix="/api/contact", tags=["contact"])
app.include_router(contact.admin_router, prefix="/api/admin/messages", tags=["admin-messages"])
app.include_router(analytics.router, prefix="/api/admin/analytics", tags=["analytics"])
app.include_router(uploads.router, prefix="/api/uploads", tags=["uploads"])


@app.get("/", tags=["health"])
def root():
    return {"status": "ok", "service": settings.APP_NAME, "env": settings.ENV}


@app.get("/api/health", tags=["health"])
def health_check():
    return {"status": "healthy"}
