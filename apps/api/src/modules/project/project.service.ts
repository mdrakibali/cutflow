import type { Database } from '../../db';
import { ApiError } from '../../utils/apiError';
import { getPaginationParams } from '../../utils/paginate';
import type { ProjectEntity } from './project.interface';
import * as projectRepo from './project.repository';
import type {
  CreateProjectPayload,
  ListProjectsQueryPayload,
  UpdateProjectPayload,
} from './project.validation';

export async function getProjects(db: Database, ownerId: string, query: ListProjectsQueryPayload) {
  const { page, limit, offset } = getPaginationParams(query);
  const { items, total } = await projectRepo.getProjects(db, ownerId, limit, offset);
  return { items, total, page, limit };
}

export async function getProjectById(
  db: Database,
  ownerId: string,
  id: string,
): Promise<ProjectEntity> {
  const project = await projectRepo.getProjectById(db, id);
  if (!project) throw ApiError.notFound('Project not found.');
  if (project.ownerId !== ownerId) throw ApiError.forbidden('Access denied.');
  return project;
}

export async function createProject(
  db: Database,
  ownerId: string,
  payload: CreateProjectPayload,
): Promise<ProjectEntity> {
  return projectRepo.createProject(db, ownerId, payload);
}

export async function updateProject(
  db: Database,
  ownerId: string,
  id: string,
  payload: UpdateProjectPayload,
): Promise<ProjectEntity> {
  const existing = await getProjectById(db, ownerId, id);
  if (payload.expectedRevision !== undefined && existing.revision !== payload.expectedRevision) {
    throw ApiError.conflict('Project has been modified. Refresh before saving.');
  }
  const updated = await projectRepo.updateProject(db, id, existing.revision, payload);
  if (!updated) throw ApiError.notFound('Project not found.');
  return updated;
}

export async function deleteProject(db: Database, ownerId: string, id: string): Promise<void> {
  await getProjectById(db, ownerId, id);
  await projectRepo.deleteProject(db, id);
}
