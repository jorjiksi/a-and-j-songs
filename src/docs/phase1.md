# Phase 1 — Infrastructure & Skeleton

## Project Structure

```
/
├── docker-compose.yml        # All 7 services
├── .env                      # Environment variables (included, no setup needed)
├── .gitignore
├── nginx/
│   ├── Dockerfile
│   └── nginx.conf            # Reverse proxy config
├── backend/                  # Django project (separate repository)
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── entrypoint.sh         # Migrations → init_storage → gunicorn
│   ├── manage.py
│   ├── requirements.txt
│   ├── pytest.ini
│   ├── config/
│   │   ├── __init__.py       # Imports Celery app
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   ├── asgi.py
│   │   └── celery.py
│   ├── apps/
│   │   ├── core/             # Healthcheck, init_storage command
│   │   ├── users/            # User, Subscription, Referral
│   │   ├── catalog/          # CatalogSong
│   │   ├── poems/            # Template, Poem, Questionnaire
│   │   ├── songs/            # Song, Rating
│   │   ├── orders/           # Order, Purchase
│   │   ├── jobs/             # Job, tasks.ping
│   │   └── freelancers/      # FreelancerJob
│   └── tests/
│       ├── test_health.py
│       └── test_models.py
└── frontend/                 # Next.js project (separate repository)
    ├── Dockerfile
    ├── .dockerignore
    ├── package.json
    ├── tsconfig.json
    ├── tailwind.config.ts
    ├── postcss.config.ts
    └── src/
        ├── app/
        │   ├── layout.tsx    # Root layout
        │   ├── page.tsx      # "Coming soon" placeholder
        │   └── globals.css   # Tailwind directives
        └── lib/
            └── api.ts        # Base fetch client
```

---

## Docker Compose Services

| Service | Image | Host Port | Purpose |
|---------|-------|-----------|---------|
| `db` | postgres:16 | — | PostgreSQL, data in `db_data` volume |
| `redis` | redis:7-alpine | — | Celery broker + result backend |
| `minio` | minio/minio | 9000, 9001 | S3 storage; console at :9001 |
| `api` | python:3.12-slim | — | Django + Gunicorn |
| `worker` | python:3.12-slim | — | Celery worker |
| `frontend` | node:20-alpine | — | Next.js dev server |
| `nginx` | nginx:alpine | **80** | Reverse proxy |

`api` and `worker` are built from the same `Dockerfile` with different `command`.

`api` and `worker` start only after `db` and `redis` pass their healthchecks.
`nginx` starts only after `api` and `frontend` are healthy.

---

## Environment Variables

A single `.env` file in the project root, connected via `env_file` in compose.
**The file is included in the archive — no manual setup needed before running.**

| Variable | Default | Purpose |
|---|---|---|
| `DJANGO_SECRET_KEY` | `change-me-in-production` | Django secret key |
| `DJANGO_DEBUG` | `True` | Debug mode |
| `DATABASE_URL` | `postgres://app:app@db:5432/app` | Database connection |
| `REDIS_URL` | `redis://redis:6379/0` | Redis connection |
| `CELERY_BROKER_URL` | `redis://redis:6379/0` | Celery broker |
| `CELERY_RESULT_BACKEND` | `redis://redis:6379/1` | Celery results |
| `MINIO_ENDPOINT` | `minio:9000` | MinIO address |
| `MINIO_ROOT_USER` | `minioadmin` | MinIO login |
| `MINIO_ROOT_PASSWORD` | `minioadmin` | MinIO password |
| `MINIO_BUCKET_MP3` | `mp3` | Bucket for audio tracks |
| `MINIO_BUCKET_AVATARS` | `avatars` | Bucket for avatars |

---

## Database Models (13 tables)

| Table | App | Key Fields |
|-------|-----|------------|
| `users_user` | users | UUID PK, email (unique), google_id, referral_code |
| `users_subscription` | users | OneToOne→User, plan, status, discount_pct |
| `users_referral` | users | referrer→User, referred→User |
| `catalog_catalogsong` | catalog | title, mp3_url, price_usd, is_active |
| `poems_template` | poems | occasion, questions (JSON), is_active |
| `poems_poem` | poems | user→User, source (user/ai/freelancer), text, word_count |
| `poems_questionnaire` | poems | user→User, template→Template, answers (JSON) |
| `songs_song` | songs | poem→Poem, variant_number, status, mp3_url |
| `songs_rating` | songs | user→User, song→Song, score — unique(user, song) |
| `orders_order` | orders | user→User, tariff (0–4), status, poem→Poem |
| `orders_purchase` | orders | order→Order, amount_usd, discount_pct, paid_at |
| `jobs_job` | jobs | job_type, status, payload (JSON), retry_count |
| `freelancers_freelancerjob` | freelancers | order→Order, poet→User, status, sla_deadline |

Custom user model: `AUTH_USER_MODEL = "users.User"`.
Login via Google OAuth (implemented in Phase 2) — password is not used (`set_unusable_password()`).

---

## Nginx Routes

| URL | Proxied to |
|-----|-----------|
| `/api/*` | `api:8000` |
| `/admin/*` | `api:8000` |
| `/static/*` | `static_files` volume (served directly) |
| `/*` | `frontend:3000` |

WebSocket upgrade is configured for Next.js hot-reload in dev mode.

---

## Celery

- Config: `config/celery.py`, imported via `config/__init__.py`
- `app.autodiscover_tasks()` automatically finds `tasks.py` in all apps
- Test task: `apps.jobs.tasks.ping` → returns `"pong"`

Verify:
```bash
# From inside the api container:
celery -A config inspect ping
```

---

## MinIO / init_storage

Management command `init_storage` runs from `entrypoint.sh` on every `api` startup.
Creates `mp3` and `avatars` buckets if they don't exist. Idempotent.

MinIO Console: `http://localhost:9001` (login: `minioadmin` / `minioadmin`).

---

## Getting Started

```bash
tar -xzf phase1.tar.gz
cd phase1
sudo docker compose up --build
```

No additional setup required.

---

## Tests

```bash
sudo docker compose exec api pytest tests/ -v
```

Coverage:
- `test_health.py` — GET /api/health/ returns 200 + `{"status": "ok"}`
- `test_models.py` — all 13 models, unique constraints, default statuses (14 passing)

---

## Phase 1 Checklist

- [x] Backend + frontend folder structure
- [x] `docker-compose.yml` — 7 services, healthchecks, volumes, networks
- [x] `.env` included with development defaults — no manual setup needed
- [x] `settings.py` — PostgreSQL via `dj-database-url`, CORS, DRF, Celery, MinIO
- [x] All 13 models with migrations
- [x] `AUTH_USER_MODEL = "users.User"` — custom user model
- [x] `GET /api/health/` → `{"status": "ok"}`
- [x] Django Admin — all models registered, English labels, A&J songs branding
- [x] Celery — `config/celery.py`, test task `ping`
- [x] `init_storage` — creates MinIO buckets on startup
- [x] `entrypoint.sh` — migrate → init_storage → collectstatic → gunicorn
- [x] Nginx — `/api/`, `/admin/`, `/` → correct upstreams, nginx waits for api+frontend
- [x] Next.js — App Router, TypeScript strict, Tailwind, placeholder, `api.ts`
- [x] Tests — 14 passing
- [x] `.dockerignore` for backend and frontend
- [x] Documentation in English
