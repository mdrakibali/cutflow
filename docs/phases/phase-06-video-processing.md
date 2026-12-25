# Phase 06 — Video processing infrastructure & FFmpeg

Phase 06 adds the D1 processing job schema, the Your CR-style backend `job` module, the portable Node.js `apps/processor` FFmpeg/FFprobe service with safe subprocess execution, real FFmpeg 7.1.6 integration benchmarks, and container packaging (`Dockerfile`).

## Infrastructure decision

Heavy video processing runs in a portable **Node.js + FFmpeg container** (`apps/processor`), decoupled from the public Cloudflare Worker (`apps/api`). Cloudflare Containers is the preferred Cloudflare-first runtime when provisioned, and the exact same container runs on any standard container host.

## Delivered scope

- **D1 schema & migration:** `processing_jobs` and `processing_job_attempts` in `apps/api/src/db/schema/job.schema.ts`, migration `apps/api/drizzle/0002_lucky_misty_knight.sql` applied locally (`--local`).
- **Backend `job` module (`apps/api/src/modules/job/`):** functional layered `routes -> controller -> service -> repository` with idempotency keys, allowlisted job types (`probe`, `thumbnail`, `trim`, `transcode`), strict state machine, cancel/retry endpoints, and OpenAPI 3.1/Scalar docs.
- **Processor service (`apps/processor/`):** pure Node 24 TypeScript wrapper around `ffmpeg` and `ffprobe` using `spawn(binary, args, { shell: false })`, timeout + `AbortSignal` cancellation, stderr progress parsing, isolated temp directories (`withTempJobDir`), and non-root `Dockerfile`.
- **Tests:** `apps/api/tests/job.test.ts` plus real FFmpeg 7.1.6 integration benchmark below.
- **Docs & skill:** `docs/video-processing-architecture.md`, `docs/processing-api-reference.md`, and `.agents/skills/video-processing/SKILL.md`.

## Measured FFmpeg 7.1.6 benchmark (local Linux host)

Input: programmatically generated `4.00s` `1280×720` `30fps` H.264/AAC MP4 (`195,544` bytes).

| Operation                 | Execution time |     Output size | Verified output  |
| ------------------------- | -------------: | --------------: | ---------------- |
| Thumbnail (`640w` JPEG)   |       `420 ms` |  `12,081` bytes | Non-empty JPEG   |
| Fast trim (`-c copy`)     |       `216 ms` | `128,948` bytes | Playable MP4     |
| Accurate trim (`libx264`) |    `10,049 ms` |  `67,575` bytes | Playable MP4     |
| Transcode `9:16` (`720p`) |     `3,620 ms` | `110,002` bytes | `720×1280` H.264 |

## Blockers & remaining cloud items

- **Docker daemon:** `docker` is not installed on this Linux host, so `apps/processor/Dockerfile` has not been built into an image here.
- **Cloudflare R2, Queues, Workflows & Containers:** live cloud provisioning requires explicit owner approval.
- **Remote D1 migration:** `0002_lucky_misty_knight.sql` is applied locally (`--local`); apply `--remote` once ready.
