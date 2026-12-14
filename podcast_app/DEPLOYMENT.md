# Deploying the Django backend

The front end and API are separate. The backend build context is `podcast_app/podcastsite` and the Dockerfile is `Dockerfile` inside that directory.

## Before deploying

1. Run `python -m pip install -r requirements.txt` inside the build context.
2. Copy `.env.example` to `.env` for local SQLite development. Run `python manage.py migrate`, `python manage.py test`, then `python manage.py runserver`.
3. From `podcast-front`, run `npm ci` and `npm run dev`. The default API origin is `http://localhost:8000`; override it with `VITE_API_URL` when needed.

## Suggested free tier

Use [Render Free](https://render.com/docs/free) for Django and [Neon Free](https://neon.com/blog/neon-free-plan-1-gb-per-project) for PostgreSQL, preferably in nearby regions. Do not select Render Free PostgreSQL for persistent data: it expires after 30 days. Render Free web services sleep after 15 idle minutes; a first response can take about a minute. Keep the frontend on its current static host and connect it to the API. This is a tradeoff of the free backend, not a frontend performance bug.

Use a separate [GitHub Actions schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) on the default branch for RSS (for example 17 minutes past every sixth hour). Add a manual trigger as well. In the job, set its working directory to `podcast_app/podcastsite`, install the pinned Python dependencies, and run `python manage.py sync_rss`. Set `DATABASE_URL`, `RSS_URL`, and the required Django environment variables with GitHub Actions secrets/variables. Verify the private repository stays within your [included Actions usage](https://docs.github.com/en/billing/reference/product-usage-included). No schedule is enabled by this patch.

## Container web service

- Select the Docker runtime, set the root/build context to `podcast_app/podcastsite`, and use `/healthz/` as the health check. The image reads the host's `PORT` and runs migrations and collects static files before serving.
- Configure `SECRET_KEY` with a secret unique to production, `DEBUG=False`, and `IS_HTTPS_USED=True` for a host terminating TLS. Set `ALLOWED_HOSTS` to any custom API hosts (an instance's Render hostname is picked up automatically).
- Set `DATABASE_URL` to the external PostgreSQL connection string with TLS, including `sslmode=require` when supplied by the provider. Do not copy it into the repository.
- Set `CORS_ALLOWED_ORIGINS` to the exact HTTPS front-end origin(s), without paths or trailing slashes. Set `VITE_API_URL` to the hosted API origin on the front-end service and rebuild it.
- Set `RSS_URL` to the real RSS feed URL. Do not assume cron inside a sleeping web container will run. To smoke-test an import in an authorized environment, run `python manage.py sync_rss`; for unattended import, a separately scheduled job can run the same command using the database and feed configuration. Give the job only the credentials it needs.
- Uploaded local art and files in `MEDIA_ROOT` are not persistent on an ephemeral deployment. Keep audio on the RSS provider and use persistent object storage for Django-managed uploads before depending on those uploads in production. `collectstatic` does not preserve media.

## Smoke test after setup

Confirm `/healthz/` and `/api/episodes/` return HTTP 200. Open the public site on mobile, filter the archive, open a blog article, and play and pause a real episode. In the network panel, verify that API and media requests succeed over HTTPS. Do not mark the deployment verified only because health is green.

### Managing images and the RSS feed

- In the Persian panel, open **تصاویر سایت** to upload artwork. Select **حذف این تصویر بعد از ذخیره** and save to remove one image. New uploads (up to 8 MiB each) are persisted in the existing Postgres database and served via the API host even with DEBUG off. Legacy files still present under MEDIA_ROOT remain readable. Files already lost from Render's temporary filesystem need to be uploaded again.
- Open **تنظیمات RSS** at `/panel/podcast/rss/`, save the public HTTPS feed URL, then use **ورود اپیزودها از RSS** to import. Changing the link does not start a sync and does not delete existing episodes. The manual import updates episodes by GUID. This does not enable any scheduled jobs.
