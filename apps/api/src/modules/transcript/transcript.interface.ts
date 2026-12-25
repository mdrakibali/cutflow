import type { TRANSCRIPT_STATUSES } from '../../db/schema/enums';

export type TranscriptStatus = (typeof TRANSCRIPT_STATUSES)[number];

export interface TranscriptEntity {
  id: string;
  ownerId: string;
  projectId: string;
  sourceAssetId: string;
  language: string;
  modelId: string;
  status: TranscriptStatus;
  artifactObjectKey: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TranscriptSegmentEntity {
  id: string;
  transcriptId: string;
  startMs: number;
  endMs: number;
  text: string;
  speaker: string | null;
  confidence: number | null;
  segmentOrder: number;
}
