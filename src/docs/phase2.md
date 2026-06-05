# Phase 2 — MVP: Tariffs 0, 1, 2 + Deploy

## What was built

Full backend for the first three tariffs, auth system, background task pipeline,
CI workflow, and production deploy config.

---

## New Files

```
backend/
├── apps/
│   ├── core/management/commands/
│   │   └── wait_for_db.py        # Polls DB until available on startup
│   ├── users/
│   │   ├── tokens.py             # JWT create/decode helpers
│   │   ├── authentication.py     # DRF auth backend — reads JWT from cookie
│   │   ├── views.py              # google_login, token_refresh, logout, me
│   │   └── urls.py               # /api/auth/*
│   ├── catalog/
│   │   ├── serializers.py
│   │   ├── views.py              # catalog_list, catalog_detail
│   │   └── urls.py               # /api/catalog/*
│   ├── poems/
│   │   ├── claude_client.py      # Claude API wrapper with mock mode
│   │   ├── tasks.py              # generate_poem_task (Celery)
│   │   ├── serializers.py
│   │   ├── views.py              # upload_poem, template_list, submit_questionnaire, job_status
│   │   └── urls.py               # /api/poems/*, /api/templates/*, /api/questionnaires/*
│   ├── songs/
│   │   ├── suno.py               # Suno API client with mock mode
│   │   ├── tasks.py              # generate_songs_task (Celery)
│   │   └── storage.py            # MinIO presigned URL helper
│   └── orders/
│       ├── serializers.py
│       ├── views.py              # order_list, create_order, order_detail, pay_order
│       └── urls.py               # /api/orders/*
├── tests/
│   ├── test_auth.py              # 10 tests
│   ├── test_orders.py            # 6 tests
│   └── test_poems.py             # 8 tests
docker-compose.prod.yml           # Production compose override
nginx/
├── nginx.prod.conf               # SSL + HTTP→HTTPS redirect
└── Dockerfile.prod
.github/workflows/ci.yml          # GitHub Actions CI
```

---

## API Endpoints

### Auth
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | `/api/auth/google/` | — | Exchange Google ID token for JWT cookies |
| POST | `/api/auth/refresh/` | cookie | Issue new access token |
| POST | `/api/auth/logout/` | ✓ | Clear auth cookies |
| GET | `/api/auth/me/` | ✓ | Current user profile |

### Catalog (Tariff 0)
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | `/api/catalog/` | — | List active catalog songs |
| GET | `/api/catalog/<id>/` | — | Catalog song detail |

### Poems & Questionnaires
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | `/api/poems/upload/` | ✓ | Tariff 1 — upload own lyrics, trigger generation |
| GET | `/api/templates/` | — | List questionnaire templates |
| POST | `/api/questionnaires/` | ✓ | Tariff 2 — submit questionnaire, trigger AI poem + songs |
| GET | `/api/jobs/<id>/` | ✓ | Poll background job status |

### Orders
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | `/api/orders/` | ✓ | List user's orders with songs + download URLs |
| POST | `/api/orders/create/` | ✓ | Create order |
| GET | `/api/orders/<id>/` | ✓ | Order detail |
| POST | `/api/orders/<id>/pay/` | ✓ | Mark order paid (stub — replaced by Lemon Squeezy in phase 3) |

---

## Auth Flow

1. Frontend gets Google ID token via Google Sign-In button
2. Sends `POST /api/auth/google/` with `{"id_token": "..."}`
3. Backend verifies token against `https://oauth2.googleapis.com/tokeninfo`
4. Creates or updates `User` record
5. Returns JWT access + refresh tokens as **httpOnly cookies**
6. All subsequent requests send cookies automatically
7. Access token expires in 60 min → frontend calls `POST /api/auth/refresh/`

---

## Background Task Pipeline

### Tariff 1 (own lyrics)
```
POST /api/poems/upload/
  → Poem created (source=user)
  → Song records created (status=pending)
  → Job created (generate_song)
  → generate_songs_task.delay(job_id)
      → SunoClient.generate(lyrics) — polls Suno API
      → Song records updated (mp3_url, status=done)
      → Job status=done
```

### Tariff 2 (AI poet)
```
POST /api/questionnaires/
  → Questionnaire created
  → Job created (generate_poem)
  → generate_poem_task.delay(job_id)
      → ClaudeClient.generate_poem(occasion, answers)
      → Poem created (source=ai)
      → Job status=done
      → generate_songs_task.delay(new_job_id)  ← chained
          → SunoClient.generate(lyrics)
          → Song records updated
```

Frontend polls `GET /api/jobs/<id>/` every 5–10 seconds to check status.

---

## Mock Mode

Both external APIs support mock mode via env variables — **enabled by default in `.env`**:

| Variable | Default | Effect |
|---|---|---|
| `SUNO_MOCK=True` | True | Returns fake MP3 URLs instantly, no API call |
| `ANTHROPIC_MOCK=True` | True | Returns hardcoded poem text, no API call |

To use real APIs: set keys in `.env` and flip flags to `False`:
```
SUNO_API_KEY=your-evolink-key
SUNO_MOCK=False
ANTHROPIC_API_KEY=your-anthropic-key
ANTHROPIC_MOCK=False
```

---

## New Environment Variables

```
# Auth
GOOGLE_CLIENT_ID=          # from Google Cloud Console
GOOGLE_CLIENT_SECRET=      # (reserved for future server-side flow)
JWT_SECRET_KEY=            # any random string, keep secret in prod
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60
JWT_REFRESH_TOKEN_EXPIRE_DAYS=30

# Suno API (EvoLink)
SUNO_API_KEY=
SUNO_API_URL=https://api.evoapi.io
SUNO_MOCK=True

# Anthropic Claude API
ANTHROPIC_API_KEY=
ANTHROPIC_MOCK=True
```

---

## Technical Debt from Phase 1 — Done

- [x] `wait_for_db` management command — replaces `|| true` in entrypoint.sh
- [x] `LOGGING` in settings.py — JSON stdout format
- [x] Flower service in docker-compose.yml — available at `http://localhost:5555`

---

## CI/CD

GitHub Actions workflow at `.github/workflows/ci.yml`:
- Triggers on push to `main`/`develop` and PRs to `main`
- Spins up postgres + redis services
- Runs `python manage.py check` + `pytest tests/ -v`
- All env vars set via `env:` block — no secrets needed for tests (mock mode)

---

## Production Deploy

```bash
# On VPS (Hetzner/DigitalOcean):
git clone <repo>
cd <repo>
cp .env.example .env   # fill in real keys + DJANGO_DEBUG=False + DJANGO_SECRET_KEY
sudo docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

SSL via Let's Encrypt + certbot (auto-renew every 12h).
Before first deploy: replace `YOUR_DOMAIN` in `nginx/nginx.prod.conf`.

---

## Tests

```bash
sudo docker compose exec api pytest tests/ -v
```

**38 tests total — 38 passing.**

| File | Tests | Coverage |
|------|-------|---------|
| test_health.py | 1 | Healthcheck endpoint |
| test_models.py | 14 | All 13 models, constraints, defaults |
| test_auth.py | 10 | JWT tokens, Google login (mocked), refresh, logout |
| test_orders.py | 6 | Catalog, order create/pay, auth guards |
| test_poems.py | 8 | Upload, questionnaire, job status, Celery tasks |

---

## Phase 2 Checklist

- [x] `wait_for_db` command — clean startup without race conditions
- [x] Structured JSON logging to stdout
- [x] Flower at `:5555` for Celery monitoring
- [x] Google OAuth 2.0 — verify ID token, create/update user
- [x] JWT in httpOnly cookies — access + refresh tokens
- [x] `JWTCookieAuthentication` DRF backend
- [x] Catalog API — public, paginated list
- [x] Poem upload API (tariff 1) — triggers song generation
- [x] Questionnaire API (tariff 2) — triggers poem + song generation
- [x] Claude API client with mock mode
- [x] Suno API client with mock mode
- [x] Celery tasks: `generate_poem_task`, `generate_songs_task`
- [x] Job status polling endpoint
- [x] Orders API — create, list, detail, pay (stub)
- [x] MinIO presigned URL for MP3 download
- [x] GitHub Actions CI workflow
- [x] `docker-compose.prod.yml` + Nginx SSL config
- [x] 38 tests passing
