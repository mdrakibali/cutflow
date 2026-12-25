export const PROJECTS_ROUTE = '/projects';
export const PROJECTS_PATH = '/api/v1/projects';

export type ProjectStatusDto = 'draft' | 'ready' | 'archived';

export type ProjectDto = {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  aspectRatio: string;
  status: ProjectStatusDto;
  revision: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateProjectRequest = {
  id?: string;
  name: string;
  description?: string | null;
  aspectRatio?: string;
};

export type UpdateProjectRequest = {
  name?: string;
  description?: string | null;
  aspectRatio?: string;
  status?: ProjectStatusDto;
  expectedRevision?: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStatus(value: unknown): value is ProjectStatusDto {
  return value === 'draft' || value === 'ready' || value === 'archived';
}

export function isCreateProjectRequest(value: unknown): value is CreateProjectRequest {
  if (!isRecord(value) || typeof value.name !== 'string') return false;
  const name = value.name.trim();
  if (name.length < 1 || name.length > 80) return false;
  if (value.id !== undefined && (typeof value.id !== 'string' || value.id.trim().length === 0)) {
    return false;
  }
  if (
    value.description !== undefined &&
    value.description !== null &&
    (typeof value.description !== 'string' || value.description.length > 500)
  ) {
    return false;
  }
  if (
    value.aspectRatio !== undefined &&
    (typeof value.aspectRatio !== 'string' || value.aspectRatio.trim().length === 0)
  ) {
    return false;
  }
  return true;
}

export function isUpdateProjectRequest(value: unknown): value is UpdateProjectRequest {
  if (!isRecord(value)) return false;
  if (
    value.name !== undefined &&
    (typeof value.name !== 'string' ||
      value.name.trim().length < 1 ||
      value.name.trim().length > 80)
  ) {
    return false;
  }
  if (
    value.description !== undefined &&
    value.description !== null &&
    (typeof value.description !== 'string' || value.description.length > 500)
  ) {
    return false;
  }
  if (value.aspectRatio !== undefined && typeof value.aspectRatio !== 'string') return false;
  if (value.status !== undefined && !isStatus(value.status)) return false;
  if (
    value.expectedRevision !== undefined &&
    (typeof value.expectedRevision !== 'number' ||
      !Number.isInteger(value.expectedRevision) ||
      value.expectedRevision < 1)
  ) {
    return false;
  }
  return true;
}

export function isProjectDto(value: unknown): value is ProjectDto {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.ownerId === 'string' &&
    typeof value.name === 'string' &&
    (value.description === null || typeof value.description === 'string') &&
    typeof value.aspectRatio === 'string' &&
    isStatus(value.status) &&
    typeof value.revision === 'number' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}
