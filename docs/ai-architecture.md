# AI highlight detection architecture

Cutflow separates speech-to-text transcription, LLM highlight analysis, candidate ranking, boundary refinement, and deterministic FFmpeg clipping behind clean provider interfaces.

## Model selection

- **Transcription primary:** `@cf/openai/whisper-large-v3-turbo` (Cloudflare Workers AI) — multilingual speech (English `en`, Bengali `bn`, auto-detect) with timestamped segments, WebVTT fallback parsing, VAD filtering, and hallucination guard (`condition_on_previous_text: false`).
- **Highlight analysis primary:** `@cf/google/gemma-4-26b-a4b-it` (Cloudflare Workers AI) — OpenAI Chat Completions format (`choices[0].message.content`) with `chat_template_kwargs: { enable_thinking: false }` for fast deterministic JSON output.
- **Highlight analysis fallback chain:**
  1. Primary fallback: `@cf/meta/llama-3.3-70b-instruct-fp8-fast` (legacy Workers AI `{ response }` format with `response_format: { type: 'json_object' }`).
  2. Secondary fallback: `@cf/meta/llama-3.1-8b-instruct-fp8` (compact fast fallback for capacity/rate-limit resilience).
- **Provider abstraction:** `TranscriptionProvider` and `HighlightProvider` in `apps/api/src/modules/ai/providers/ai-provider.interface.ts`, implemented by `workers-ai-transcription.provider.ts` and `workers-ai-highlight.provider.ts`. Models are configurable via `AI_TRANSCRIPTION_MODEL`, `AI_HIGHLIGHT_MODEL`, `AI_FALLBACK_HIGHLIGHT_MODEL`, and `AI_SECONDARY_FALLBACK_MODEL`.

## Pipeline stages

`PREPARING_MEDIA` → `TRANSCRIBING` → `ANALYZING` → `RANKING` → `REFINING` → `SAVING_RESULTS` → `COMPLETED`

1. `extractSpeechAudio` (`apps/processor`) extracts 16kHz mono 64kbps MP3 audio from source media into R2 (`users/{ownerId}/projects/{projectId}/audio/{assetId}.mp3`). Workers never load raw video files into memory.
2. When extracted audio is missing, `ai.media.ts` creates/reuses an idempotent `extract_audio` job in `processing_jobs` and waits for `POST /api/v1/analyses/{analysisId}/audio-ready` (protected by timing-safe `X-Processor-Secret`).
3. Transcription produces timestamped segments persisted in D1 (`transcripts`, `transcript_segments`) plus a JSON artifact in R2. On retry, existing `transcriptId` skips re-transcription (idempotent resume).
4. Versioned prompt `v1` wraps transcript text inside `<transcript_data>` tags as **untrusted data**, instructs Bengali/English script preservation, and rejects URLs/shell/FFmpeg output via `isSafeOutputText`.
5. `validateAndRankCandidates` rejects out-of-range/invalid candidates, scores using explainable weights (`hook: 0.30`, `clarity: 0.25`, `context: 0.25`, `engagement: 0.20`), and deduplicates overlaps > 70%.
6. `refineClipBoundary` aligns candidates to transcript segment boundaries with configurable padding.
7. Queue consumer `handleProcessingQueueBatch` (`apps/api/src/modules/ai/ai.queue.ts`) runs asynchronously via Cloudflare Queues (`cutflow-processing-queue`, DLQ `cutflow-processing-dlq`) with exponential backoff retries capped by `maxAttempts`.
8. Accepted highlights are submitted to the Phase 06 FFmpeg job pipeline—AI models never construct raw FFmpeg commands.
