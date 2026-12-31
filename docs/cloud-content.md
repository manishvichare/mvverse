# Hosted content and file storage

## Where content lives

| Content | Storage |
| --- | --- |
| Blog and technical note text, drafts and publication status | PostgreSQL |
| Project descriptions, links and technologies | PostgreSQL |
| Certificate titles, issuers, dates and file links | PostgreSQL |
| Uploaded certificate PDFs and images | S3-compatible object storage |
| Uploaded project and blog cover images | S3-compatible object storage |
| Profile, skills and messages | PostgreSQL |

The admin dashboard is available at /admin. Use Projects, Blogs or Certificates to manage content. Blog drafts appear publicly after publication. Uploaded files are stored by the backend and their URLs are saved with the corresponding records when you save the form.

## Connect hosting

1. Create a managed PostgreSQL database and an S3-compatible bucket with a public delivery URL or CDN. The files delivered at that URL are public.
2. Configure the backend hosting environment with the values below. Replace the placeholders with values from your providers. Keep connection details in your hosting environment.

```text
DATABASE_URL=postgresql+psycopg2://USER:PASSWORD@HOST:5432/DATABASE
STORAGE_DRIVER=s3
S3_BUCKET=your-bucket
S3_REGION=your-region
S3_ENDPOINT_URL=
S3_PUBLIC_BASE_URL=https://your-public-file-domain
```

For S3-compatible providers, set S3_ENDPOINT_URL to the provider's API endpoint. Leave it empty for AWS S3. S3_PUBLIC_BASE_URL must resolve to the root of the bucket's public file delivery path. The SDK uses the hosting environment's AWS credential provider chain. Configure the bucket access needed for the backend to upload files and for the public delivery URL to serve them.

3. Apply the database migrations against the new database with `alembic upgrade head` from the backend directory. Configure the frontend's NEXT_PUBLIC_API_URL to the hosted API URL ending in /api before building the frontend. Set the backend's ALLOWED_ORIGINS to include the frontend's hosted origin.
4. Sign in at the hosted /admin page and upload a certificate or project image. Save the record, then check the public page and open the uploaded file.

## Existing local content

Changing the connection settings does not copy your existing SQLite records or local uploads. Back up the local database and uploads directory first. Import existing records into PostgreSQL and copy existing files to the bucket, then update their stored URLs to the public delivery URL before switching the live site. Keep the local copies until you have verified the hosted pages.

## Local development

The default STORAGE_DRIVER=local keeps uploads under the backend's uploads directory. The default database is SQLite. Cloud services are only used after you configure them.

## Native Supabase Storage

Set STORAGE_DRIVER=supabase in the backend environment once configured.
SUPABASE_URL is the project URL (https://PROJECT_REF.supabase.co).
SUPABASE_BUCKET defaults to mvverse-files. SUPABASE_SECRET_KEY is a server-only
Supabase secret API key. It has broad project access, so never put it in frontend
variables or share it. The native API also requires authorization for private
bucket operations. The backend exposes uploaded file links for public portfolio
display. Set the frontend API URL to the deployed backend before building.

The native adapter has been tested with mocked requests. A live upload and
download must be verified after configuration. Existing local files are not
automatically migrated.

## Hosting checklist

- Deploy the FastAPI backend and Next.js frontend as separate services.
- Set the backend's DATABASE_URL to the Supabase Postgres connection string.
- Set STORAGE_DRIVER=supabase, SUPABASE_URL to the project origin,
  SUPABASE_BUCKET to mvverse-files and SUPABASE_SECRET_KEY to the server key.
- Set PUBLIC_API_BASE_URL to the hosted backend origin, without /api.
  New upload links will use this origin. Existing localhost links need updating.
- Set ALLOWED_ORIGINS to a JSON array containing the hosted frontend origin.
- Set NEXT_PUBLIC_API_URL to the hosted backend URL ending in /api before
  building the frontend.
- Run Alembic migrations against the hosted database, then verify the admin
  account, a draft and published note, a project, and a certificate upload.
- Open the certificate from the hosted site to verify file delivery.

Local tests do not establish that the hosted services are connected. Keep
environment secrets in the backend hosting environment.
