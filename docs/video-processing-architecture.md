# Video processing architecture

Cutflow isolates heavy **FFmpeg / FFprobe** compute from the public **Cloudflare Worker** API.

## Components

- **Cloudflare Workers (`apps/api`):** authentication, ownership checks, job creation (`idempotency_key`), allowlisted configuration validation, status polling, cancel/retry endpoints.
- **Cloudflare D1 (`cutflow-db`):** `processing_jobs` and `processing_job_attempts` tables tracking state transitions, progress, attempt counts, and output object keys.
- **Cloudflare R2:** private source videos, generated thumbnails (`users/{userId}/projects/{projectId}/thumbnails/{jobId}.jpg`), and processed exports (`.../exports/{jobId}.mp4`).
- **Portable Processor (`apps/processor`):** Node.js 24 + TypeScript + FFmpeg/FFprobe container (`Dockerfile`, non-root `node` user). Runs identically locally, on **Cloudflare Containers**, or on any container host.
- **Future Cloud Orchestration (Phase 07+):** Cloudflare Queues (`cutflow-processing-queue`) for decoupled job dispatch + Cloudflare Workflows for durable multi-step recovery.

## Processing sequence

```mermaid
sequenceDiagram
  participant Mobile as Expo Mobile App
  participant API as Cutflow Worker API
  participant D1 as Cloudflare D1
  participant Proc as FFmpeg Processor
  participant R2 as Cloudflare R2
  Mobile->>API: POST /api/v1/projects/{id}/jobs
  API->>D1: Insert processing_jobs (QUEUED)
  API-->>Mobile: 201 job record
  Proc->>R2: Download source video to isolated temp dir
  Proc->>Proc: Run ffprobe / ffmpeg (arg array, no shell)
  Proc->>R2: Upload verified output
  Proc->>API: Update job status COMPLETED + output_object_key
  Mobile->>API: GET /api/v1/jobs/{jobId}
```

## Job state machine

`QUEUED` → `RUNNING` → `COMPLETED`  
`RUNNING` → `RETRY_WAIT` → `RUNNING`  
`RUNNING` → `CANCEL_REQUESTED` → `CANCELLED`  
`FAILED` / `CANCELLED` → `QUEUED` (via `/retry`, up to `maxAttempts = 3`)  
Terminal state `COMPLETED` cannot be cancelled or re-run.

## Security invariants

- Subprocess execution uses `spawn(binary, args, { shell: false })` — **never** shell string interpolation.
- Operations are strictly allowlisted (`probe`, `thumbnail`, `trim`, `transcode`).
- Isolated temporary directories are removed in `finally` blocks after every job.
- Original source media is never overwritten or deleted during processing.
