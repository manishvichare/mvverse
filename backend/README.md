# MVVerse — Backend

FastAPI service powering the MVVerse portfolio + blog site. Handles Projects,
Blogs, Skills, Achievements, Journey, About, Contact, and admin auth — all
behind a REST API consumed by the Next.js frontend.

---

## Stack

- **FastAPI** — web framework
- **SQLAlchemy 2.0** — ORM
- **Alembic** — database migrations
- **Pydantic v2** — request/response validation
- **python-jose** — JWT auth
- **passlib[bcrypt]** — password hashing
- **SQLite** for local dev (swap for Postgres in production)

---

## Project structure

```
backend/
├── app/
│   ├── main.py              FastAPI app, CORS, router mounting
│   ├── config/               settings, DB session, security/JWT
│   ├── models/                SQLAlchemy tables (one file per resource)
│   ├── schemas/               Pydantic in/out shapes
│   ├── routes/                 API endpoints
│   ├── services/               CRUD / business logic
│   └── utils/                  uploads, slugify, reading time, spam guard
├── alembic/                  database migrations
├── uploads/                  dev-only file storage
├── requirements.txt
├── .env.example
└── README.md                 you are here
```

---

## 1. Setup

**Requirements:** Python 3.11+

```bash
cd backend

# create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# install dependencies
pip install -r requirements.txt

# copy env file and fill in real values
cp .env.example .env
```

Open `.env` and set at minimum:

```
SECRET_KEY=<a long random string>
DATABASE_URL=sqlite:///./mvverse.db        # or your Postgres URL
```

Generate a strong `SECRET_KEY`:

```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```

---

## 2. Database migrations (Alembic)

Tables are also auto-created on app startup for convenience (`Base.metadata.create_all`
in `main.py`'s lifespan), but **Alembic is the source of truth** for anything
beyond local prototyping — use it once you touch a model.

```bash
# apply all existing migrations (creates every table)
alembic upgrade head

# after changing a model, generate a new migration automatically
alembic revision --autogenerate -m "add featured flag to skills"

# apply the new migration
alembic upgrade head

# roll back the last migration
alembic downgrade -1

# see current revision / history
alembic current
alembic history
```

The included `0001_initial` migration creates all eight tables: `users`,
`about`, `projects`, `blogs`, `skills`, `achievements`, `journey`, and
`contact_messages`.

> Alembic reads the real database URL from `app.config.settings` (via `.env`)
> — you never need to hardcode it in `alembic.ini`.

---

## 3. Create the first admin user

There's no public signup route (MVVerse has exactly one admin). Create the
owner account with a short Python shell:

```bash
python3
```

```python
from app.config.database import SessionLocal
from app.schemas.user import UserCreate
from app.services.user_service import create_user

db = SessionLocal()
create_user(db, UserCreate(email="you@example.com", password="a-strong-password", full_name="Your Name"))
db.close()
```

---

## 4. Run the API

```bash
uvicorn app.main:app --reload
```

- API base: `http://localhost:8000`
- Interactive docs (Swagger): `http://localhost:8000/docs`
- Alternative docs (ReDoc): `http://localhost:8000/redoc`
- Health check: `GET /api/health`

---

## 5. Authentication

```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "you@example.com", "password": "a-strong-password"}'
```

Returns a JWT:

```json
{ "access_token": "eyJ...", "token_type": "bearer" }
```

Use it on protected (write) routes:

```bash
curl -X POST http://localhost:8000/api/projects \
  -H "Authorization: Bearer eyJ..." \
  -H "Content-Type: application/json" \
  -d '{"title": "My Project", "description": "..."}'
```

All `GET` routes on public resources (projects, blogs, skills, achievements,
journey, about) are open. Every `POST` / `PUT` / `DELETE`, plus the admin
messages and analytics routes, require this bearer token.

---

## 6. API overview

| Resource | Base path | Auth |
|---|---|---|
| Auth | `/api/auth/login`, `/api/auth/me` | — |
| About | `/api/about` | GET public · PUT admin |
| Projects | `/api/projects` | GET public · write admin |
| Blogs | `/api/blogs`, `/api/blogs/slug/{slug}` | GET public · write admin |
| Skills | `/api/skills` | GET public · write admin |
| Achievements | `/api/achievements` | GET public · write admin |
| Journey | `/api/journey` | GET public · write admin |
| Contact | `/api/contact` (submit) | public, rate-limited |
| Admin inbox | `/api/admin/messages` | admin |
| Analytics | `/api/admin/analytics` | admin |

Full request/response shapes are in `/docs` once the server is running.

---

## 7. File uploads

`app/utils/file_upload.py` validates type/size and saves files under
`uploads/`, served back at `/uploads/...`. Dev-only — swap for S3 or another
object store before deploying (update `save_upload()` and `UPLOAD_DIR`
accordingly).

---

## 8. Production notes

- Set `ENV=production`, `DEBUG=false`, and a real `DATABASE_URL` (Postgres) in `.env`.
- Add `psycopg2-binary` to `requirements.txt` (already listed, commented out) if using Postgres.
- Run `alembic upgrade head` as part of your deploy step — don't rely on `create_all` in production.
- Lock down `ALLOWED_ORIGINS` in `settings.py` to your real frontend domain.
- Put `uploads/` on persistent/object storage, not local disk, on ephemeral hosts.
