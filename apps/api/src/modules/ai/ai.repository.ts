import { desc, eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { aiAnalyses } from '../../db/schema';
import { ApiError } from '../../utils/apiError';
import type { AiAnalysisEntity, AnalysisStage } from './ai.interface';

export async function createAnalysis(
  db: Database,
  input: {
    ownerId: string;
    projectId: string;
    sourceAssetId: string;
    modelId: string;
    promptVersion: string;
    preferencesJson: string;
  },
): Promise<AiAnalysisEntity> {
  const now = new Date();
  const [created] = await db
    .insert(aiAnalyses)
    .values({
      id: crypto.randomUUID(),
      ...input,
      stage: 'PREPARING_MEDIA',
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!created) throw ApiError.internalServer('Failed to create AI analysis.');
  return created;
}

export async function getAnalysisById(db: Database, id: string): Promise<AiAnalysisEntity | null> {
  const [row] = await db.select().from(aiAnalyses).where(eq(aiAnalyses.id, id));
  return row ?? null;
}

export async function listAnalysesByProject(
  db: Database,
  projectId: string,
): Promise<AiAnalysisEntity[]> {
  return db
    .select()
    .from(aiAnalyses)
    .where(eq(aiAnalyses.projectId, projectId))
    .orderBy(desc(aiAnalyses.createdAt));
}

export async function updateAnalysisStage(
  db: Database,
  id: string,
  stage: AnalysisStage,
  errorMessage?: string | null,
): Promise<AiAnalysisEntity | null> {
  const [updated] = await db
    .update(aiAnalyses)
    .set({ stage, errorMessage: errorMessage ?? null, updatedAt: new Date() })
    .where(eq(aiAnalyses.id, id))
    .returning();
  return updated ?? null;
}
