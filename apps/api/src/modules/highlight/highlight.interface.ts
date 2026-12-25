import type { HIGHLIGHT_STATUSES } from '../../db/schema/enums';

export type HighlightStatus = (typeof HIGHLIGHT_STATUSES)[number];

export interface HighlightSuggestionEntity {
  id: string;
  analysisId: string;
  ownerId: string;
  projectId: string;
  sourceAssetId: string;
  title: string;
  summary: string;
  reason: string;
  topic: string;
  startMs: number;
  endMs: number;
  score: number;
  scoreBreakdownJson: string;
  modelId: string;
  promptVersion: string;
  status: HighlightStatus;
  processingJobId: string | null;
  createdAt: Date;
  updatedAt: Date;
}
