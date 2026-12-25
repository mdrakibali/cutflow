import { eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { exportConfigs } from '../../db/schema';
import { ApiError } from '../../utils/apiError';
import type { ExportConfigEntity } from './export.interface';
import type { UpsertExportConfigPayload } from './export.validation';

export async function getExportConfig(
  db: Database,
  projectId: string,
): Promise<ExportConfigEntity | null> {
  const [row] = await db.select().from(exportConfigs).where(eq(exportConfigs.projectId, projectId));
  return row ?? null;
}

export async function upsertExportConfig(
  db: Database,
  projectId: string,
  payload: UpsertExportConfigPayload,
): Promise<ExportConfigEntity> {
  const existing = await getExportConfig(db, projectId);
  const now = new Date();
  if (existing) {
    const [updated] = await db
      .update(exportConfigs)
      .set({ ...payload, outputFilename: payload.outputFilename.trim(), updatedAt: now })
      .where(eq(exportConfigs.projectId, projectId))
      .returning();
    if (!updated) throw ApiError.internalServer('Failed to update export config.');
    return updated;
  }
  const [created] = await db
    .insert(exportConfigs)
    .values({
      id: crypto.randomUUID(),
      projectId,
      ...payload,
      outputFilename: payload.outputFilename.trim(),
      updatedAt: now,
    })
    .returning();
  if (!created) throw ApiError.internalServer('Failed to create export config.');
  return created;
}
