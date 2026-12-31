# MVVerse — Frontend

Next.js (App Router, TypeScript) public site + admin dashboard for MVVerse.
Talks to the FastAPI backend over REST — see `backend/README.md` for that side.

---

## Stack

- **Next.js 16** (App Router, Active LTS)
- **React 19**
- **TypeScript**
- **Tailwind CSS**
- **react-markdown** — renders blog post content

> **Version note:** this project was originally scaffolded on Next.js 14,
> which reached end-of-life on Oct 26, 2025 (no further security patches
> from Vercel, ever). It's since been upgraded to Next 16 (Active LTS) to
> stay on a supported, patched release line. The one breaking change this
> required: dynamic route `params` are now async (`Promise`-based) — see
> `app/projects/[id]/page.tsx` and `app/blog/[slug]/page.tsx` for the
> pattern if you add more dynamic routes.

---

## Project structure

```
frontend/
├── app/                  routes — public pages + /admin dashboard
├── components/            layout, home, projects, blog, shared, admin
├── lib/                   api.ts (typed fetch client), auth.ts, types.ts
├── public/                static assets
├── package.json
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── .env.local             NEXT_PUBLIC_API_URL
```

---

## 1. Setup

**Requirements:** Node.js 18.17+ (Next.js 14 requirement)

```bash
cd frontend
npm install
```

`.env.local` is already set up for local dev:

```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

Change this if your backend runs somewhere else.

### Production search and hosting settings

Set these environment variables on the frontend hosting service **before building**.
Replace the example addresses with your actual public HTTPS addresses.

```env
NEXT_PUBLIC_SITE_URL=https://your-portfolio.example
NEXT_PUBLIC_API_URL=https://your-api.example/api
```

The site URL enables canonical URLs, social metadata URLs and `/sitemap.xml`.
`/robots.txt` excludes admin routes from crawling, and admin pages also send
`noindex` metadata. The sitemap includes published blogs and projects returned
by the API. Make the API reachable during the frontend build and in production.
Public server-rendered data is revalidated every 60 seconds, so published edits
can take a short time to appear. Browser admin requests remain uncached.

Run `npm run build` and `npm run start` to test the production build locally.
After deployment, check `/robots.txt`, `/sitemap.xml`, a blog and a project page.

---

## 2. Run the dev server

Make sure the **backend is running first** (`uvicorn app.main:app --reload` in `backend/`), then:

```bash
npm run dev
```

- Public site: `http://localhost:3000`
- Admin dashboard: `http://localhost:3000/admin` (redirects to `/admin/login` if not signed in)

Log in with the admin account you created on the backend (see `backend/README.md` section 3).

---

## 3. Pages

| Route | Purpose |
|---|---|
| `/` | Home — hero, featured projects/blog, tech stack, and latest updates feed |
| `/about` | About / profile |
| `/projects`, `/projects/[id]` | Projects list + detail |
| `/blog`, `/blog/[slug]` | Blog list + post |
| `/skills` | Skills grouped by category |
| `/achievements` | Certifications & achievements |
| `/contact` | Contact form (posts to `/api/contact`) |
| `/admin/*` | Owner-only dashboard, gated by JWT from `/api/auth/login` |

---

## 4. How auth works here

- `lib/auth.ts` stores the JWT returned by `/api/auth/login` in `localStorage`.
- `lib/api.ts` attaches it as a `Bearer` header on every request automatically.
- `app/admin/layout.tsx` checks for a token client-side and redirects to
  `/admin/login` if missing — this is convenience routing, not a security
  boundary. The backend's `Depends(get_current_user)` is what actually
  protects each write endpoint.

For production, consider moving the token to an httpOnly cookie set by a
Next.js route handler if you want CSRF-hardened auth.

---

## 5. Image uploads

`components/admin/ImageUploader.tsx` posts to `POST /api/uploads/image` with
a `multipart/form-data` body. **That route doesn't exist on the backend
yet** — `app/utils/file_upload.py`'s `save_upload()` is ready, it just needs
a thin route wired to it, e.g.:

```python
# backend/app/routes/uploads.py
from fastapi import APIRouter, Depends, UploadFile
from app.config.security import get_current_user
from app.utils.file_upload import save_upload

router = APIRouter()

@router.post("/image")
def upload_image(file: UploadFile, current_user=Depends(get_current_user)):
    url = save_upload(file, subfolder="images")
    return {"url": url}
```

Then mount it in `main.py`:
```python
app.include_router(uploads.router, prefix="/api/uploads", tags=["uploads"])
```

---

## 6. Build for production

```bash
npm run build
npm run start
```

Update `NEXT_PUBLIC_API_URL` in `.env.local` (or your host's env config) to
your deployed backend URL before building, and add your production image
host to `next.config.js`'s `images.remotePatterns`.

---

## 7. Design notes

The current styling is intentionally simple — a clean neutral palette
(`ink` / `paper` / `accent`) with Fraunces for display type and Inter for
body text — so every page is functional and readable out of the box. Swap
`tailwind.config.ts` tokens and component classNames to restyle; nothing
in `lib/` or the route logic depends on the visual layer.
