---
name: video-processing
description: Change Cutflow FFmpeg/FFprobe processing operations, job schemas, state machine transitions, or container configuration.
---

# Cutflow video processing skill

- Keep FFmpeg/FFprobe execution inside `apps/processor/`, never inside `apps/api` (Cloudflare Workers).
- Always spawn `ffmpeg` / `ffprobe` with argument arrays and `{ shell: false }`. Never interpolate untrusted strings into shell commands.
- Always isolate per-job temp files using `withTempJobDir(...)` and delete them in `finally`.
- Never modify or delete source media during processing.
- Validate job state transitions with `canTransitionJobStatus()` and keep `COMPLETED` terminal.
- Run real FFmpeg integration tests when changing filters, codecs, or trim flags.
