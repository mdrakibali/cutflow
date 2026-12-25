import type { Database } from '../../db';
import * as projectService from '../project/project.service';
import type { ExportConfigEntity } from './export.interface';
import * as exportRepo from './export.repository';
import type { UpsertExportConfigPayload } from './export.validation';

export async function getExportConfig(
  db: Database,
  ownerId: string,
  projectId: string,
): Promise<ExportConfigEntity | null> {
  await projectService.getProjectById(db, ownerId, projectId);
  return exportRepo.getExportConfig(db, projectId);
}

export async function upsertExportConfig(
  db: Database,
  ownerId: string,
  projectId: string,
  payload: UpsertExportConfigPayload,
): Promise<ExportConfigEntity> {
  await projectService.getProjectById(db, ownerId, projectId);
  return exportRepo.upsertExportConfig(db, projectId, payload);
}
