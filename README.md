# Manish Vichare — Personal Portfolio & Blog

A personal portfolio + blog platform: a public site (Projects, Blog, Skills,
Achievements, Journey, About, Contact) backed by a private `/admin`
dashboard for managing every piece of content.

Two independent apps in one repo, sharing nothing but a REST API contract.

```
mvverse/
├── frontend/          Next.js public site + admin dashboard
├── backend/           FastAPI service + database models
├── docs/              spec, architecture reference, diagrams
├── docker-compose.yml optional — backend + Postgres for local dev
├── .gitignore
└── README.md          you are here
```

---

## Quick start

You need both apps running to use the site — the frontend calls the
backend's API for every page.

### 1. Backend (FastAPI)

```bash
cd backend
py -m venv venv               # Windows: py -m venv venv | macOS/Linux: python3 -m venv venv
.\venv\Scripts\Activate.ps1   # Windows PowerShell
# source venv/bin/activate    # macOS/Linux

pip install -r requirements.txt
copy .env.example .env        # macOS/Linux: cp .env.example .env
# edit .env — set SECRET_KEY (see backend/README.md for how to generate one)

alembic upgrade head          # create the database tables
uvicorn app.main:app --reload
```

Backend runs at `http://localhost:8000` — interactive docs at `/docs`.

Create your admin account (one-time) — see `backend/README.md` §3.

### 2. Frontend (Next.js)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`. Admin dashboard at `/admin`.

Full setup detail, environment variables, and troubleshooting live in each
app's own README:

- **[backend/README.md](backend/README.md)** — Python setup, Alembic
  migrations, creating the admin user, auth, API route table, production
  notes.
- **[frontend/README.md](frontend/README.md)** — Node setup, page map, how
  auth/uploads work, production build.

---

## Optional: Docker

To run the backend + Postgres in containers instead of a local venv:

```bash
docker compose up --build
```

This starts Postgres and the API together (see `docker-compose.yml`). The
frontend still runs on the host with `npm run dev` for fast hot-reload —
it's not containerized here.

---

## Docs

- **[docs/product-spec.md](docs/product-spec.md)** — what this project is, who
  it's for, page-by-page behavior, and the public-read/admin-write access
  model.
- **[docs/architecture.md](docs/architecture.md)** — every folder, every
  file, one-line purpose each, plus a "where do I add X" quick reference.
- **[docs/diagrams/](docs/diagrams/)** — system/ER/flow diagrams as the
  project grows.

Start with the architecture doc any time you're not sure where something
lives or where a new feature should go.

---

## Why split this way

- **Independent deploys** — the frontend redeploys on a content/design
  change without touching the API, and vice versa.
- **Independent stacks** — Python on the backend, TypeScript on the
  frontend, each with its own tooling and dependency file.
- **One contract between them** — the only coupling is the set of REST
  endpoints under `/api`. Change an endpoint's shape and both sides need to
  agree; nothing else does.

---

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 16 (App Router, Active LTS), React 19, TypeScript, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy 2.0, Pydantic v2 |
| Database | SQLite (dev) / PostgreSQL (production) |
| Migrations | Alembic |
| Auth | JWT (python-jose) + bcrypt password hashing |

---

## Status

Actively scaffolded and functional: full CRUD across all eight resources,
working auth, a typed API client, and a public site + admin dashboard both
wired end-to-end. See `docs/product-spec.md` §11 for what's still open
(production hosting, real analytics, password reset, etc.).

## Hosted content storage

See [Hosted content and file storage](docs/cloud-content.md) for the PostgreSQL and cloud object storage setup, dashboard workflow, and existing-content migration notes.
