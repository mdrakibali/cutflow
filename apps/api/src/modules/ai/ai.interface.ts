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
  promptVersion: string;
  preferencesJson: string;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}
