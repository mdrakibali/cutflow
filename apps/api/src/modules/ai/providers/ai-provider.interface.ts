export interface TranscriptSegmentInput {
  startMs: number;
  endMs: number;
  text: string;
  speaker?: string | null;
  confidence?: number | null;
}

export interface ScoreBreakdown {
  hook: number;
  clarity: number;
  context: number;
  engagement: number;
}

export interface RawHighlightCandidate {
  title: string;
  startMs: number;
  endMs: number;
  summary: string;
  reason: string;
  topic: string;
  scores: ScoreBreakdown;
}

export interface TranscriptionProvider {
  readonly modelId: string;
  transcribe(input: {
    audioBytes: Uint8Array;
    mimeType: string;
    language?: string;
  }): Promise<{ language: string; segments: TranscriptSegmentInput[]; durationMs?: number }>;
}

export interface HighlightProvider {
  readonly modelId: string;
  analyze(input: { systemPrompt: string; userPrompt: string }): Promise<{
    candidates: RawHighlightCandidate[];
    inputTokens?: number;
    outputTokens?: number;
    usedModelId?: string;
    fallbackUsed?: boolean;
  }>;
}
