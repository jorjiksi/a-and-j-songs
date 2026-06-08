# Phase 2 — MVP: Tariffs 0, 1, 2 + Frontend

## What was built

Full backend for the first three tariffs, auth system, background task pipeline,
CI workflow, production deploy config, and complete frontend across 5 subphases.

---

## Subphases

### 2.1 — Dev Login + Layout Shell ✅
- `Navbar` with home icon, nav links, login/logout
- Homepage with 3D logo, animated waveform, CTA buttons
- `/login` page with dev-login form (email only, debug mode)
- `src/lib/auth.ts` — `getMe()` helper

### 2.2 — Catalog Page (Tariff 0) ✅
- `/catalog` — grid of catalog songs with audio player
- `CatalogCard` — title, description, price, Buy/Download button
- `AudioPlayer` — HTML5 player with play/pause and progress bar
- Free songs: green badge + Download button
- Paid songs: Buy button → order created → redirect to `/orders`
- MinIO proxied via Nginx at `/media/` to avoid CORS

### 2.3 — Upload Lyrics (Tariff 1) ✅
- `/create` — three-card selector (My Lyrics / AI Poet / Live Poet)
- `/create/upload` — textarea with word counter, submit
- `/jobs/[jobId]` — polling page with countdown timer and progress bar
- `SongCard` — variant number, audio player, download button
- Auto-creates `Order` (status=paid) on submit

### 2.4 — AI Poet (Tariff 2) ✅
- `/create/ai` — occasion selector from templates
- `QuestionnaireForm` — renders questions from template JSON
- After submit: poem generated → shown to user for approval/editing
- User approves poem → song generation triggered
- Local model fallback banner when Claude + OpenAI both fail
- 20 fixtures loaded automatically on startup (5 per occasion)
- Claude → OpenAI → local model fallback chain

### 2.5 — Personal Account + Live Poet placeholder ✅
- `/orders` — order history with auth guard
- `OrderCard` — tariff author label, payment status, date+time, songs with player + download
- Empty state with "Create your first song" CTA
- `/create/poet` — "Coming soon" page with alternative options
- Order auto-created for tariff 1 (on upload) and tariff 2 (on poem approve)

---

## Backend API Endpoints

### Auth
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | `/api/auth/google/` | — | Exchange Google ID token for JWT cookies |
| POST | `/api/auth/dev-login/` | — | Dev-only login by email (DEBUG=True only) |
| POST | `/api/auth/refresh/` | cookie | Issue new access token |
| POST | `/api/auth/logout/` | ✓ | Clear auth cookies |
| GET | `/api/auth/me/` | ✓ | Current user profile |

### Catalog
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | `/api/catalog/` | — | List active catalog songs |
| GET | `/api/catalog/<id>/` | — | Catalog song detail |

### Poems & Questionnaires
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | `/api/poems/upload/` | ✓ | Tariff 1 — upload lyrics, trigger generation |
| POST | `/api/poems/<id>/approve/` | ✓ | Approve/edit AI poem, trigger song generation |
| GET | `/api/templates/` | — | List questionnaire templates (random order) |
| POST | `/api/questionnaires/` | ✓ | Submit questionnaire, trigger poem generation |
| GET | `/api/jobs/<id>/` | ✓ | Poll job status (includes songs + poem_text) |

### Orders
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | `/api/orders/` | ✓ | List user's orders with songs + presigned URLs |
| POST | `/api/orders/create/` | ✓ | Create order |
| GET | `/api/orders/<id>/` | ✓ | Order detail |
| POST | `/api/orders/<id>/pay/` | ✓ | Mark order paid (stub — Lemon Squeezy in phase 3) |

---

## AI Generation Pipeline

### Tariff 1 (own lyrics)
```
POST /api/poems/upload/
  → Poem created (source=user) + Order created (tariff=1, paid)
  → 2 Song records (status=pending)
  → Job created (generate_song)
  → generate_songs_task.delay()
      → SunoClient.generate(lyrics)
      → Songs updated (mp3_url, status=done)
      → Job status=done
```

### Tariff 2 (AI poet) — two-step
```
POST /api/questionnaires/
  → Questionnaire created + Job created (generate_poem)
  → generate_poem_task.delay()
      → ClaudeClient.generate_poem()  ← fallback: OpenAI → local model
      → Poem created (source=ai)
      → Job status=done, poem_text returned

User sees poem, edits if needed, clicks "Generate song"

POST /api/poems/<id>/approve/
  → Order created (tariff=2, paid)
  → 2 Song records (status=pending)
  → generate_songs_task.delay()
      → SunoClient.generate(lyrics)
      → Songs updated
```

---

## AI Fallback Chain

```
Claude API → fail →
  OpenAI GPT-4o-mini → fail (or key not set) →
    Local model (placeholder text)
```

When local model is used, `is_local_model: true` is returned in job status.
Frontend shows a yellow banner with "Order from a poet" and "Use my own lyrics" options.

---

## Frontend Components

| Component | File | Purpose |
|-----------|------|---------|
| `Navbar` | components/Navbar.tsx | Top nav with auth state |
| `Stars` | components/Stars.tsx | Animated star background |
| `Waveform` | components/Waveform.tsx | Animated audio waveform |
| `BtnPrimary` | components/BtnPrimary.tsx | 3D blue button |
| `BtnSecondary` | components/BtnSecondary.tsx | 3D glass button |
| `AudioPlayer` | components/AudioPlayer.tsx | HTML5 player with progress bar |
| `CatalogCard` | components/CatalogCard.tsx | Song card for catalog |
| `SongCard` | components/SongCard.tsx | Generated song with player + download |
| `QuestionnaireForm` | components/QuestionnaireForm.tsx | Dynamic form from template JSON |
| `OrderCard` | components/OrderCard.tsx | Order history card |

---

## New Environment Variables (Phase 2)

```
GOOGLE_CLIENT_ID=          # Google Cloud Console
JWT_SECRET_KEY=            # Any random string
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60
JWT_REFRESH_TOKEN_EXPIRE_DAYS=30
SUNO_API_KEY=              # EvoLink API key
SUNO_MOCK=True             # False for real generation
ANTHROPIC_API_KEY=         # Anthropic console
ANTHROPIC_MOCK=True        # False for real generation
OPENAI_API_KEY=            # Optional fallback
```

---

## Technical Debt (Phase 2 → Backlog)

- Payment confirmation screen before generation (Lemon Squeezy in phase 3)
- Download blocked until payment confirmed (phase 3)
- MinIO bucket should be private with presigned URLs in production
- `wait_for_db` ✅, structured logging ✅, Flower monitoring ✅

---

## Tests

```bash
sudo docker compose exec api pytest tests/ -v
```

**38 tests — 38 passing.**

| File | Tests | Coverage |
|------|-------|---------|
| test_health.py | 1 | Healthcheck endpoint |
| test_models.py | 14 | All 13 models, constraints, defaults |
| test_auth.py | 10 | JWT tokens, Google login (mocked), refresh, logout, dev-login |
| test_orders.py | 6 | Catalog, order create/pay, auth guards |
| test_poems.py | 8 | Upload, questionnaire, job status, Celery tasks |

---

## Phase 2 Checklist

- [x] Technical debt from phase 1: wait_for_db, logging, Flower
- [x] Google OAuth 2.0 + JWT in httpOnly cookies
- [x] Dev-login endpoint (DEBUG=True only)
- [x] Catalog API + CatalogCard with audio player
- [x] Poem upload (tariff 1) + song generation pipeline
- [x] Questionnaire (tariff 2) + AI poem generation
- [x] Claude → OpenAI → local model fallback chain
- [x] Poem approval flow before song generation
- [x] 20 questionnaire templates auto-loaded on startup
- [x] Job status polling with countdown timer
- [x] Orders API with presigned MP3 URLs
- [x] Auto-create Order on tariff 1 upload and tariff 2 approve
- [x] GitHub Actions CI workflow
- [x] docker-compose.prod.yml + Nginx SSL config
- [x] Homepage redesign (3D logo, stars, waveform, 3D buttons)
- [x] /catalog page with audio player and free/paid logic
- [x] /create — 3-card selector (My Lyrics, AI Poet, Live Poet)
- [x] /create/upload — lyrics textarea with word counter
- [x] /create/ai — occasion selector + questionnaire form
- [x] /create/poet — coming soon with alternatives
- [x] /jobs/[id] — polling page with countdown + poem approval UI
- [x] /orders — order history with player, download, tariff labels
- [x] /login — dev login form
- [x] 38 tests passing
