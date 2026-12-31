# MVVerse — Docs

This folder holds the project's reference documents — the spec, the
architecture reference, and any diagrams — kept alongside the code so they
never drift out of sync with what's actually built.

## Contents

| File | Purpose |
|---|---|
| `product-spec.md` | What MVVerse is, who it's for, and what each page/feature does. Fill this in as the single source of truth for product decisions. |
| `architecture.md` | Full backend + frontend file-by-file reference — every folder, every file, one-line purpose each. Matches the actual `backend/` and `frontend/` trees. |
| `architecture.pdf` | Same content as `architecture.md`, formatted as a shareable PDF. |
| `MVVerse_-_Complete_Project_Architecture.pdf` | The original architecture reference document this project was scaffolded from. |
| `diagrams/` | Any exported diagrams (system architecture, ER diagrams, user flows). See `diagrams/README.md`. |

## Keeping this in sync

Whenever you add a new resource (model + schema + route + service on the
backend, or a new page/component on the frontend), update `architecture.md`
to reflect it — that file is meant to always describe the real repo, not an
earlier plan for it.
