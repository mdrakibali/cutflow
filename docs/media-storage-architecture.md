# Media storage & resumable upload architecture

Cutflow uses **direct client-to-Cloudflare R2 uploads** authorized by short-lived SigV4 presigned URLs issued by the Cloudflare Worker API. Video bytes never pass through Worker RAM or D1.

## Upload flow

```mermaid
sequenceDiagram
  participant Mobile as Expo Mobile App
  participant API as Cutflow Worker API
  participant D1 as Cloudflare D1
  participant R2 as Cloudflare R2
  Mobile->>API: POST /api/v1/projects/{id}/uploads
  API->>D1: Create media_assets + upload_sessions
  API-->>Mobile: session + mode (single|multipart) + presigned URL(s)
  Mobile->>R2: PUT bytes directly (single or multipart parts)
  Mobile->>API: POST /api/v1/uploads/{id}/complete (ETags)
  API->>R2: Complete multipart + HEAD size check
  API->>D1: Mark asset ready & session COMPLETED
```

## Object key layout

```text
users/{userId}/projects/{projectId}/sources/{assetId}
users/{userId}/projects/{projectId}/thumbnails/{assetId}
users/{userId}/projects/{projectId}/clips/{clipId}
users/{userId}/projects/{projectId}/exports/{exportId}
```

## Thresholds & limits

- **Single-part threshold:** `16 MB` (`SINGLE_PART_THRESHOLD_BYTES`)
- **Multipart part size:** `8 MB` (`DEFAULT_MULTIPART_PART_SIZE`, above R2's 5 MB minimum)
- **Max file size:** `2 GB` (`MAX_UPLOAD_FILE_BYTES`)
- **Presigned URL TTL:** `15 minutes` (`900s`)
- **Upload session TTL:** `24 hours`
- **Client concurrency:** `2` parts in flight, up to `3` retries per part

## State machine

`PENDING` → `UPLOADING` ⇄ `PAUSED` → `COMPLETING` → `COMPLETED`  
Cancellation (`CANCELLED`) is blocked once `COMPLETED`. Expired sessions transition to `EXPIRED`. Repeated `/complete` calls on a `COMPLETED` session are idempotent.

## Required R2 configuration (not provisioned automatically)

Set in `apps/api/.dev.vars` locally or Cloudflare secrets in production:

- `R2_ACCOUNT_ID`
- `R2_BUCKET_NAME` (e.g., `cutflow-media`)
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- Optional Worker binding: `R2_BUCKET` in `wrangler.jsonc`

## Cost notes

Direct-to-R2 avoids egress fees (Cloudflare R2 charges $0 egress) and keeps Worker execution time minimal (only metadata writes, presigning, and multipart completion).
