# MVVerse — Full Project Architecture (Folders & Files)

A single consolidated tree of the entire MVVerse monorepo — every folder and every file, frontend and backend, in one place.

```
mvverse/
├── frontend/                         Next.js public site + admin dashboard
├── backend/                          FastAPI service + database models
├── docs/                             spec, architecture doc, diagrams
├── docker-compose.yml                spins up backend + Postgres for local dev
├── .gitignore                        excludes .env, node_modules/, __pycache__/, uploads/
└── README.md                         project overview, setup steps, deploy notes
```

---

## backend/

```
backend/
├── app/
│   ├── main.py                       creates the FastAPI app, mounts routers, sets up CORS
│   │
│   ├── config/
│   │   ├── settings.py               reads .env; exposes DB url, secret key, allowed origins
│   │   ├── database.py               SQLAlchemy engine + session; per-request DB dependency
│   │   └── security.py               password hashing, JWT issue/verify, admin-auth dependency
│   │
│   ├── models/                       one SQLAlchemy table class per resource
│   │   ├── user.py                   the single admin/owner account
│   │   ├── about.py                  one-row profile: bio, education, goals, links
│   │   ├── project.py                project records
│   │   ├── blog.py                   blog post records, keyed by slug
│   │   ├── skill.py                  skill records, grouped by category
│   │   ├── achievement.py            achievement / certification records
│   │   ├── journey.py                journey milestone records
│   │   └── contact.py                submitted contact messages
│   │
│   ├── schemas/                      Pydantic in/out shapes — one file per resource, mirrors models/
│   │   ├── user.py
│   │   ├── about.py
│   │   ├── project.py
│   │   ├── blog.py
│   │   ├── skill.py
│   │   ├── achievement.py
│   │   ├── journey.py
│   │   └── contact.py
│   │
│   ├── routes/                       the actual endpoints — thin, one router per resource
│   │   ├── auth.py                   POST /api/auth/login → issues a JWT for the owner
│   │   ├── about.py                  GET / PUT /api/about
│   │   ├── projects.py               GET / POST / PUT / DELETE /api/projects
│   │   ├── blogs.py                  GET / POST / PUT / DELETE /api/blogs
│   │   ├── skills.py                 GET / POST / PUT / DELETE /api/skills
│   │   ├── achievements.py           GET / POST / PUT / DELETE /api/achievements
│   │   ├── journey.py                GET / POST / PUT / DELETE /api/journey
│   │   ├── contact.py                POST /api/contact, GET /api/admin/messages
│   │   └── analytics.py              GET /api/admin/analytics
│   │
│   ├── services/                     business logic called by routes — the actual CRUD work
│   │   ├── user_service.py
│   │   ├── about_service.py
│   │   ├── project_service.py
│   │   ├── blog_service.py
│   │   ├── skill_service.py
│   │   ├── achievement_service.py
│   │   ├── journey_service.py
│   │   └── contact_service.py
│   │
│   └── utils/
│       ├── file_upload.py            validates type/size, saves an uploaded file, returns its URL
│       ├── slugify.py                turns a blog title into a URL-safe slug
│       ├── reading_time.py           estimates minutes-to-read from post content
│       └── spam_guard.py             basic rate-limit / spam checks for the contact form
│
├── uploads/                          dev-only file storage (prod uses object storage)
├── alembic/                          database migration scripts (optional but recommended)
├── requirements.txt                  Python dependencies (fastapi, sqlalchemy, python-jose, …)
├── .env                              DB url, JWT secret — never committed
└── README.md                         how to install, migrate, and run the API locally
```

**Repeating pattern:** every resource (Projects, Blogs, Skills, Achievements, Journey, Contact) follows the same four-file flow — `models/<resource>.py` defines the table → `schemas/<resource>.py` defines what the API accepts/returns → `routes/<resource>.py` exposes it at `/api/<resource>` → `services/<resource>_service.py` does the actual DB work in between.

---

## frontend/

```
frontend/
├── app/
│   ├── layout.tsx                    root layout — nav, footer, fonts, global providers
│   ├── globals.css                   Tailwind entry + base styles
│   ├── page.tsx                      Home — pulls featured items from every section
│   ├── about/
│   │   └── page.tsx                  About
│   ├── projects/
│   │   ├── page.tsx                  Projects list / grid
│   │   └── [id]/
│   │       └── page.tsx              single project detail (optional deep-link page)
│   ├── blog/
│   │   ├── page.tsx                  Blog list — filters, tags, search
│   │   └── [slug]/
│   │       └── page.tsx              single post — public URL is /blog/{slug}
│   ├── skills/
│   │   └── page.tsx                  Skills, grouped by category
│   ├── achievements/
│   │   └── page.tsx                  Achievements & certifications
│   ├── journey/
│   │   └── page.tsx                  Journey timeline
│   ├── contact/
│   │   └── page.tsx                  Contact form
│   │
│   └── admin/                        owner-only, sits behind auth/login.tsx
│       ├── layout.tsx                checks the JWT, renders the dashboard shell + sidebar
│       ├── login/
│       │   └── page.tsx              admin login form → calls /api/auth/login
│       ├── page.tsx                  dashboard Overview
│       ├── projects/
│       │   └── page.tsx              manage projects — list + create/edit/delete
│       ├── blogs/
│       │   └── page.tsx              manage blogs — draft/publish, cover image, tags
│       ├── skills/
│       │   └── page.tsx              manage skills — category, icon, reorder
│       ├── achievements/
│       │   └── page.tsx              manage achievements — certificate upload, featured flag
│       ├── journey/
│       │   └── page.tsx              manage journey milestones
│       ├── about/
│       │   └── page.tsx              edit the single About / Profile record
│       ├── messages/
│       │   └── page.tsx              contact inbox — New / Read / Archived
│       ├── analytics/
│       │   └── page.tsx              visitor, page-view, and traffic charts
│       └── settings/
│           └── page.tsx              account + site-level settings
│
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx                shared site chrome
│   │   └── Footer.tsx                shared site chrome
│   ├── home/
│   │   ├── Hero.tsx
│   │   ├── FeaturedProjects.tsx
│   │   ├── FeaturedBlog.tsx
│   │   └── JourneyHighlights.tsx
│   ├── projects/
│   │   ├── ProjectCard.tsx
│   │   └── ProjectGrid.tsx
│   ├── blog/
│   │   ├── BlogCard.tsx
│   │   ├── BlogList.tsx
│   │   └── MarkdownRenderer.tsx
│   ├── shared/
│   │   ├── Button.tsx                reused everywhere
│   │   ├── Badge.tsx                 reused everywhere
│   │   └── CTASection.tsx            reused everywhere
│   └── admin/
│       ├── Sidebar.tsx
│       ├── DataTable.tsx
│       ├── FormField.tsx
│       └── ImageUploader.tsx
│
├── lib/
│   ├── api.ts                        typed fetch client for every backend endpoint
│   ├── auth.ts                       stores the admin JWT, attaches it to admin requests
│   └── types.ts                      TypeScript types mirroring the backend schemas
│
├── public/
│   └── images/, icons/, favicon.ico  static assets served as-is
│
├── package.json                      dependencies + scripts (dev, build, start)
├── next.config.js                    Next.js build/runtime config
├── tailwind.config.ts                design tokens — colors, spacing, fonts
├── tsconfig.json                     TypeScript compiler settings
└── .env.local                        public API base URL and any client-side config
```

**Public vs. admin routes:** everything under `app/admin/` is gated by `admin/layout.tsx`, which checks the token from `lib/auth.ts` before rendering — matching the public-read / admin-write split.

---

## Quick Reference — Where Do I Add X?

| Task | Where |
|---|---|
| Add a new public page | New folder + `page.tsx` under `frontend/app/` |
| Add a new API resource | One file each in `backend/app/models/`, `schemas/`, `routes/`, `services/` |
| Add a field to an existing resource | Edit its `model.py` + `schema.py`; add the input in the matching `admin/*/page.tsx` form |
| Change how a page looks | Edit the matching component under `frontend/components/`, not the page file itself |
| Add a new admin module | New page under `frontend/app/admin/` + matching routes/services/models on the backend |
| Change an upload rule (size, type) | `backend/app/utils/file_upload.py` |
| Change how blog slugs are generated | `backend/app/utils/slugify.py` |
| Add a security rule to an endpoint | The route file in `backend/app/routes/`, using the dependency from `config/security.py` |

*Every content type follows the same `model → schema → route → service` pattern on the backend, and the same `page → component` pattern on the frontend — so "where does this go" has the same answer for Projects as it does for Journey or Achievements.*
