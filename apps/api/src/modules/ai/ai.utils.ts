import {
  LANGUAGE_CODE_MAP,
  MAX_TRANSCRIPT_CHUNK_CHARS,
  SCORE_WEIGHTS,
  TRANSCRIPT_CHUNK_OVERLAP_SEGMENTS,
} from './ai.constants';
import type {
  RawHighlightCandidate,
  ScoreBreakdown,
  TranscriptSegmentInput,
} from './providers/ai-provider.interface';

export function computeWeightedScore(scores: ScoreBreakdown): number {
  const clamp = (n: number) => (Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0);
  const raw =
    clamp(scores.hook) * SCORE_WEIGHTS.hook +
    clamp(scores.clarity) * SCORE_WEIGHTS.clarity +
    clamp(scores.context) * SCORE_WEIGHTS.context +
    clamp(scores.engagement) * SCORE_WEIGHTS.engagement;
  return Math.round(raw);
}

export function chunkTranscriptSegments(
  segments: readonly TranscriptSegmentInput[],
  maxChars = MAX_TRANSCRIPT_CHUNK_CHARS,
  overlap = TRANSCRIPT_CHUNK_OVERLAP_SEGMENTS,
): TranscriptSegmentInput[][] {
  if (!segments.length) return [];
  const chunks: TranscriptSegmentInput[][] = [];
  let index = 0;

  while (index < segments.length) {
    const chunkStart = index;
    const chunk: TranscriptSegmentInput[] = [];
    let chars = 0;
    while (index < segments.length) {
      const seg = segments[index];
      if (!seg) break;
      const lineLen = seg.text.length + 24;
      if (chunk.length > 0 && chars + lineLen > maxChars) break;
      chunk.push(seg);
      chars += lineLen;
      index++;
    }
    chunks.push(chunk);
    if (index < segments.length && overlap > 0) {
      index = Math.max(index - overlap, chunkStart + 1);
    }
  }
  return chunks;
}

export function mergeTranscriptChunks(
  chunks: readonly (readonly TranscriptSegmentInput[])[],
): TranscriptSegmentInput[] {
  const seen = new Set<string>();
  const merged: TranscriptSegmentInput[] = [];
  for (const chunk of chunks) {
    for (const seg of chunk) {
      const key = `${seg.startMs}:${seg.endMs}:${seg.text.trim().toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(seg);
    }
  }
  return merged.sort((a, b) => a.startMs - b.startMs);
}

export function refineClipBoundary(
  startMs: number,
  endMs: number,
  segments: readonly TranscriptSegmentInput[],
  sourceDurationMs: number,
  paddingMs = 250,
): { startMs: number; endMs: number } {
  const startMatch = segments.find((s) => s.startMs <= startMs && s.endMs >= startMs);
  const endMatch = [...segments].reverse().find((s) => s.startMs <= endMs && s.endMs >= endMs);
  const refinedStart = Math.max(0, (startMatch?.startMs ?? startMs) - paddingMs);
  const maxEnd =
    sourceDurationMs > 0 ? sourceDurationMs : Math.max(endMs, endMatch?.endMs ?? endMs);
  const refinedEnd = Math.min(maxEnd, (endMatch?.endMs ?? endMs) + paddingMs);
  return { startMs: refinedStart, endMs: Math.max(refinedStart + 1000, refinedEnd) };
}

function overlapRatio(aStart: number, aEnd: number, bStart: number, bEnd: number): number {
  const intersection = Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
  const minLen = Math.min(aEnd - aStart, bEnd - bStart);
  return minLen > 0 ? intersection / minLen : 0;
}

export function validateAndRankCandidates(
  candidates: readonly RawHighlightCandidate[],
  sourceDurationMs: number,
  minClipMs: number,
  maxClipMs: number,
  maxResults: number,
): Array<RawHighlightCandidate & { score: number }> {
  const valid = candidates
    .filter((c) => {
      if (!c.title.trim() || !Number.isFinite(c.startMs) || !Number.isFinite(c.endMs)) return false;
      if (c.startMs < 0 || c.endMs <= c.startMs) return false;
      if (sourceDurationMs > 0 && c.endMs > sourceDurationMs) return false;
      const dur = c.endMs - c.startMs;
      return dur >= minClipMs && dur <= maxClipMs;
    })
    .map((c) => ({ ...c, score: computeWeightedScore(c.scores) }))
    .sort((a, b) => b.score - a.score);

  const deduped: Array<RawHighlightCandidate & { score: number }> = [];
  for (const candidate of valid) {
    const duplicate = deduped.some(
      (kept) => overlapRatio(kept.startMs, kept.endMs, candidate.startMs, candidate.endMs) > 0.7,
    );
    if (!duplicate) deduped.push(candidate);
    if (deduped.length >= maxResults) break;
  }
  return deduped;
}

export function normalizeLanguageCode(raw?: string | null): string {
  if (!raw) return 'auto';
  const key = raw.trim().toLowerCase();
  if (!key) return 'auto';
  return LANGUAGE_CODE_MAP[key] ?? (key.length <= 8 ? key : 'auto');
}

export function formatTranscriptForPrompt(segments: readonly TranscriptSegmentInput[]): string {
  return segments.map((seg) => `[${seg.startMs}-${seg.endMs}] ${seg.text.trim()}`).join('\n');
}

export function isSafeOutputText(value: string): boolean {
  const lowered = value.toLowerCase();
  if (/https?:\/\//i.test(value)) return false;
  if (lowered.includes('ffmpeg ') || lowered.includes('ffprobe ')) return false;
  if (/\b(?:rm\s+-rf|curl\s+|wget\s+|sudo\s+)\b/i.test(value)) return false;
  return true;
}

export function buildAudioArtifactKey(userId: string, projectId: string, assetId: string): string {
  return `users/${userId}/projects/${projectId}/audio/${assetId}.mp3`;
}

export function buildTranscriptArtifactKey(
  userId: string,
  projectId: string,
  transcriptId: string,
): string {
  return `users/${userId}/projects/${projectId}/transcripts/${transcriptId}.json`;
}
