import type { ANALYSIS_STAGES } from '../../db/schema/enums';

export type AnalysisStage = (typeof ANALYSIS_STAGES)[number];

export interface AiAnalysisEntity {
  id: string;
  ownerId: string;
  projectId: string;
  sourceAssetId: string;
  transcriptId: string | null;
  stage: AnalysisStage;
  modelId: string;
  fallbackModelId: string | null;
  promptVersion: string;
  preferencesJson: string;
  audioObjectKey: string | null;
  audioJobId: string | null;
  idempotencyKey: string | null;
  attemptCount: number;
  maxAttempts: number;
  inputTokens: number | null;
  outputTokens: number | null;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AnalysisPreferences {
  minClipMs: number;
  maxClipMs: number;
  maxSuggestions: number;
  aspectRatio: 'original' | '9:16' | '16:9' | '1:1' | '4:5';
  language: string;
  category: string;
  topicFocus?: string;
}
