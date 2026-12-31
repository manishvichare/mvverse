# MVVerse — Product & Technical Specification

**Companion to:** `architecture.md`
**Version:** 1.0
**Status:** Draft — fill in and refine as the product takes shape.

---

## 1. What MVVerse is

MVVerse is a personal portfolio-and-blog site with a single owner (the
"admin") who manages all content through a private dashboard. Visitors see
a public site; the owner sees everything they see, plus a `/admin` area
to create, edit, and publish content.

**One-line pitch:** a single place to show your work (Projects), share your
writing (Blog), and tell your story (About, Skills, Achievements, Journey) —
with a contact form so people can reach you.

---

## 2. Audience

- **Public visitors** — recruiters, collaborators, readers. They only ever
  read; nothing they do writes to the database except submitting the
  Contact form.
- **The owner (admin)** — exactly one account. Logs into `/admin` to manage
  every piece of content on the public site.

---

## 3. Core content types

| Resource | What it represents | Public page |
|---|---|---|
| About | One-row profile: bio, education, goals, links | `/about` |
| Projects | Portfolio project entries | `/projects`, `/projects/{id}` |
| Blogs | Long-form posts, markdown content | `/blog`, `/blog/{slug}` |
| Skills | Technologies/tools, grouped by category | `/skills` |
| Achievements | Certifications, awards | `/achievements` |
| Journey | Timeline milestones (education, jobs) | `/journey` |
| Contact | Messages submitted by visitors | (admin-only inbox) |

Every resource except About and Contact follows the same shape: a list,
optional featured flag, and full CRUD from the admin dashboard.

---

## 4. Public site — pages and behavior

- **Home (`/`)** — hero pulled from About, featured Projects, latest Blog
  posts, and a highlights strip from Journey.
- **About (`/about`)** — full profile: bio, education, goals, links, resume.
- **Projects (`/projects`)** — grid of all projects; `/projects/{id}` for a
  deep-link detail view with demo/repo links.
- **Blog (`/blog`)** — list of published posts only; `/blog/{slug}` renders
  the full markdown post.
- **Skills (`/skills`)** — grouped by category.
- **Achievements (`/achievements`)** — certifications with optional
  certificate image/link.
- **Journey (`/journey`)** — chronological timeline.
- **Contact (`/contact`)** — form (name, email, subject, message) →
  `POST /api/contact`. Rate-limited and spam-checked server-side.

## 5. Admin dashboard — pages and behavior

Everything under `/admin` requires a valid JWT (see §7). Each content type
gets a list + create/edit/delete screen; About is a single edit form
(there's only ever one row).

- **Overview (`/admin`)** — content counts (projects, posts, messages).
- **Messages (`/admin/messages`)** — inbox with New / Read / Archived status.
- **Analytics (`/admin/analytics`)** — lightweight counts today; extend with
  real visitor/page-view tracking later.
- **Settings (`/admin/settings`)** — current admin account info.

---

## 6. Public-read / admin-write split

This is the core access-control principle of the whole app:

- Every `GET` on a public resource (about, projects, blogs, skills,
  achievements, journey) is open — no auth required.
- Every `POST` / `PUT` / `DELETE` on those resources requires the admin JWT.
- `POST /api/contact` is public (that's how visitors reach the owner), but
  rate-limited and spam-checked.
- Everything under `/api/admin/*` (messages, analytics) requires the JWT.

See `architecture.md` → Quick Reference for exactly where each rule lives
in code (`config/security.py`'s `get_current_user` dependency).

---

## 7. Auth

- Single admin account, created once via a script/shell command — no public
  signup route.
- `POST /api/auth/login` — email + password → JWT (`python-jose`, HS256).
- Frontend stores the JWT (currently `localStorage` — see
  `frontend/README.md` §4 for the production hardening note) and attaches
  it as a `Bearer` header on every write request.
- Token expiry: 24 hours by default (`ACCESS_TOKEN_EXPIRE_MINUTES` in
  backend `.env`).

---

## 8. Data model summary

Eight tables — see `architecture.md` → Backend for the file that defines
each one, and `backend/alembic/versions/0001_initial...py` for the exact
columns:

`users` · `about` · `projects` · `blogs` · `skills` · `achievements` ·
`journey` · `contact_messages`

`blogs.slug` is unique and drives the public URL. `contact_messages.status`
is an enum: `new` / `read` / `archived`.

---

## 9. Non-functional requirements

- **Independent deploys** — frontend and backend deploy separately; the
  only coupling is the REST contract in §10.
- **File uploads** — validated by type/size (`file_upload.py`), stored on
  local disk in dev (`backend/uploads/`), swapped for object storage
  (S3 or equivalent) in production.
- **Spam protection** — the Contact form is rate-limited per IP and checked
  against a basic keyword list (`spam_guard.py`). Upgrade to a real
  captcha/service if abuse becomes a problem.
- **Migrations** — schema changes go through Alembic, not ad-hoc
  `create_all` calls, once the project is live with real data.

---

## 10. API contract

Full endpoint list, request/response shapes, and auth requirements are
documented automatically at `/docs` (Swagger) once the backend is running —
that's the living source of truth. `architecture.md` → Backend lists every
route file and its purpose; `frontend/lib/api.ts` is the typed client that
consumes it.

---

## 11. Open questions / not yet decided

Use this section as a running list — move items into the spec proper once
decided, so this file always reflects real decisions, not open threads.

- [ ] Real analytics/visitor tracking — which service, or self-hosted?
- [ ] Production database — Postgres host/provider?
- [ ] Object storage for uploads — which provider?
- [ ] Password reset flow for the single admin account?
- [ ] Custom domain and hosting choice for frontend/backend?
