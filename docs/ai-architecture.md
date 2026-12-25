# AI highlight detection architecture

Cutflow separates speech-to-text transcription, LLM highlight analysis, candidate ranking, boundary refinement, and deterministic FFmpeg clipping behind clean provider interfaces.

## Model selection

- **Transcription primary:** `@cf/openai/whisper-large-v3-turbo` (Cloudflare Workers AI) — supports multilingual speech (English, Bengali) with timestamped segments.
- **Highlight analysis primary:** `@cf/meta/llama-3.3-70b-instruct-fp8-fast` (Cloudflare Workers AI) — structured JSON output, low latency, and Cloudflare-native billing.
- **Provider abstraction:** `TranscriptionProvider` and `HighlightProvider` in `apps/api/src/modules/ai/providers/ai-provider.interface.ts` allow swapping models via `AI_TRANSCRIPTION_MODEL` / `AI_HIGHLIGHT_MODEL` without modifying business logic.

## Pipeline stages

`PREPARING_MEDIA` → `TRANSCRIBING` → `ANALYZING` → `RANKING` → `REFINING` → `SAVING_RESULTS` → `COMPLETED`

1. `extractSpeechAudio` (`apps/processor`) extracts 16kHz mono MP3 audio from source media.
2. Transcription produces timestamped segments; long videos use `chunkTranscriptSegments` + `mergeTranscriptChunks` to prevent context overflow and boundary duplicates.
3. Versioned prompt `v1` wraps transcript text inside `<transcript_data>` tags as **untrusted data** to resist prompt injection.
4. `validateAndRankCandidates` rejects out-of-range/invalid candidates, scores using explainable weights (`hook: 0.30`, `clarity: 0.25`, `context: 0.25`, `engagement: 0.20`), and deduplicates overlaps > 70%.
5. `refineClipBoundary` aligns candidates to transcript segment boundaries with configurable padding.
6. Accepted highlights are submitted to the Phase 06 FFmpeg job pipeline—AI models never construct raw FFmpeg commands.
