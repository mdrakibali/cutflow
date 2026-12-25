# Phase 07 — AI highlight detection & automatic clip generation

Phase 07 implements the D1 schemas, backend modular routes (`ai`, `transcript`, `highlight`), provider interfaces, versioned prompt-injection-resistant prompts, transcript chunking/merging, explainable scoring, overlap deduplication, boundary refinement, and FFmpeg speech audio extraction directly on `main`.

## Delivered scope

- **D1 schema & migration:** `transcripts`, `transcript_segments`, `ai_analyses`, and `highlight_suggestions` in `apps/api/src/db/schema/ai.schema.ts`, migration `apps/api/drizzle/0003_swift_silk_fever.sql` applied locally (`--local`, 17 tables total).
- **Audio extraction:** `extractSpeechAudio` in `apps/processor/src/modules/ffmpeg/audio.service.ts` (16kHz mono MP3, safe arg arrays).
- **Backend modules (Your CR pattern):**
  - `apps/api/src/modules/ai/` (`POST/GET /projects/{projectId}/analyses`, `GET /analyses/{analysisId}`, `cancel`, `retry`)
  - `apps/api/src/modules/transcript/` (`GET /assets/{assetId}/transcript`, `GET /transcripts/{transcriptId}/segments`)
  - `apps/api/src/modules/highlight/` (`GET /analyses/{analysisId}/highlights`, `PATCH /highlights/{highlightId}`, `accept`, `reject`)
- **Tests:** `apps/api/tests/ai-highlight.test.ts` covering weighted scoring, chunking/merging, candidate validation/deduplication, boundary refinement, prompt-injection framing, OpenAPI 3.1 registration, and `401` protection.
- **Docs:** `docs/ai-architecture.md` and this report.

## Blockers & items requiring live cloud inference

- **Cloudflare Workers AI live calls:** no live Workers AI / R2 inference execution was invoked in this offline session (zero paid inference charges incurred).
- **Remote D1 migration:** `0003_swift_silk_fever.sql` is applied locally (`--local`); apply `--remote` when ready.
- **Real English & Bengali benchmark videos:** require live R2 + Workers AI credentials and authorized sample videos.

## Next recommended phase (Phase 08)

1. Connect live Workers AI bindings (`env.AI`) to execute Whisper + Llama end-to-end on real English and Bengali videos.
2. Full subtitle styling, animated caption rendering, SRT/VTT export, and FFmpeg subtitle burn-in.
