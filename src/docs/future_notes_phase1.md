# Future Notes: Phase 2

## Security: Protect MP3 files from direct access (before production)

Currently the `mp3` bucket in MinIO is set to **Public** — anyone with the URL
can download any song for free.

### What to do before going to production:

1. **Set bucket back to Private** in MinIO
2. **Use presigned URLs** — already implemented in `apps/songs/storage.py`.
   Presigned URL is valid for 1 hour, tied to a specific file, no auth required
   but impossible to guess.
3. **For catalog songs (tariff 0)** — only generate presigned URL after purchase
   is confirmed (order status = paid). The `GET /api/orders/` endpoint already
   does this via `get_presigned_url()`.
4. **Preview URLs** — for short previews it's acceptable to keep them public,
   or generate a separate short presigned URL (15 min).

### Implementation plan:
- Remove public policy from `mp3` bucket
- Update `init_storage` command to set bucket policy to private
- Update catalog API to return presigned preview URLs instead of direct MinIO URLs
- Add a separate endpoint `GET /api/catalog/<id>/preview/` that returns
  a short-lived presigned URL for the preview clip

---

## Security: Protect MP3 files from direct access (before production)

Currently the `mp3` bucket in MinIO is set to **Public** — anyone with the URL
can download any song for free.

### What to do before going to production:

1. **Set bucket back to Private** in MinIO
2. **Use presigned URLs** — already implemented in `apps/songs/storage.py`.
   Presigned URL is valid for 1 hour, tied to a specific file, impossible to guess.
3. **For catalog songs (tariff 0)** — only generate presigned URL after purchase
   is confirmed (order status = paid).
4. **Preview URLs** — keep short previews public, or generate a 15-min presigned URL.

### Implementation plan:
- Remove public policy from `mp3` bucket
- Update `init_storage` command to set bucket policy to private
- Update catalog API to return presigned preview URLs instead of direct MinIO URLs
- Add `GET /api/catalog/<id>/preview/` — returns short-lived presigned URL for preview

---

## Product: AI Poet flow — poem approval before song generation

Current flow (phase 2, wrong):
```
Questionnaire → Claude generates poem → Suno generates songs → done
```

Correct flow:
```
Questionnaire → Claude generates poem →
  [user sees poem, can edit] → Approve →
  Suno generates songs → done
```

### What needs to change:

**Backend:**
- Split `generate_poem_task` — stop after poem is created, don't chain song generation
- Add new endpoint `POST /api/poems/<id>/approve/` — user approves or edits poem text,
  then triggers `generate_songs_task`
- Poem status field needed: `draft` / `approved`
- Job for poem generation should return `poem_id` in payload when done

**Frontend:**
- `/jobs/<job_id>` page: when job type is `generate_poem` and status is `done`,
  show the poem text instead of songs
- Add edit textarea so user can tweak the poem
- "Looks good, generate song →" button → calls `/api/poems/<id>/approve/`
- Then redirect to new song generation job page

**Pricing:**
- Poem generation (Claude) = free, no charge
- Song generation (Suno) = paid, charge happens on approve

**When to implement:** beginning of phase 3, before payment integration.
