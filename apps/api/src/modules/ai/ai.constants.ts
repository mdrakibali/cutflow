export const DEFAULT_TRANSCRIPTION_MODEL = '@cf/openai/whisper-large-v3-turbo';
export const DEFAULT_HIGHLIGHT_MODEL = '@cf/google/gemma-4-26b-a4b-it';
export const FALLBACK_HIGHLIGHT_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
export const HIGHLIGHT_PROMPT_VERSION = 'v1';

export const SCORE_WEIGHTS = {
  hook: 0.3,
  clarity: 0.25,
  context: 0.25,
  engagement: 0.2,
} as const;

export const DEFAULT_MIN_CLIP_MS = 15_000;
export const DEFAULT_MAX_CLIP_MS = 90_000;
export const DEFAULT_MAX_SUGGESTIONS = 8;
export const MAX_TRANSCRIPT_CHUNK_CHARS = 12_000;
export const TRANSCRIPT_CHUNK_OVERLAP_SEGMENTS = 2;
