import type {
  CreateMediaAssetRequest,
  CreateProjectRequest,
  MediaAssetDto,
  PaginatedResponse,
  PaginationQuery,
  ProjectDto,
  UpdateMediaAssetRequest,
  UpdateProjectRequest,
} from '@cutflow/contracts';

import { createMemoryEditorHandlers, type MemoryStoreMaps } from './memory-editor-handlers';
import type { RepoResult, WorkspaceRepository } from './workspace-repository.type';

/** Isolated in-memory repository intended for tests; not production persistence. */
export function createMemoryWorkspaceRepository(): WorkspaceRepository {
  const maps: MemoryStoreMaps = {
    projects: new Map(),
    assets: new Map(),
    clips: new Map(),
    captions: new Map(),
    exportConfigs: new Map(),
  };

  function fail(code: 'NOT_FOUND' | 'FORBIDDEN' | 'CONFLICT' | 'BAD_REQUEST', message: string) {
    return { ok: false as const, code, message };
  }

  function ownedProject(ownerId: string, projectId: string): RepoResult<ProjectDto> {
    const project = maps.projects.get(projectId);
    if (!project) return fail('NOT_FOUND', 'Project not found.');
    if (project.ownerId !== ownerId) return fail('FORBIDDEN', 'Access denied.');
    return { ok: true, value: project };
  }

  const editor = createMemoryEditorHandlers(maps, ownedProject);

  return {
    ...editor,
    async listProjects(
      ownerId: string,
      page: PaginationQuery,
    ): Promise<PaginatedResponse<ProjectDto>> {
      const all = [...maps.projects.values()]
        .filter((item) => item.ownerId === ownerId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      return {
        items: all.slice(page.offset, page.offset + page.limit),
        total: all.length,
        ...page,
      };
    },
    async createProject(
      ownerId: string,
      input: CreateProjectRequest,
    ): Promise<RepoResult<ProjectDto>> {
      const id = input.id?.trim() || crypto.randomUUID();
      if (maps.projects.has(id)) return fail('CONFLICT', 'A project with this ID already exists.');
      const now = new Date().toISOString();
      const project: ProjectDto = {
        id,
        ownerId,
        name: input.name.trim(),
        description: input.description ?? null,
        aspectRatio: input.aspectRatio ?? '9:16',
        status: 'draft',
        revision: 1,
        createdAt: now,
        updatedAt: now,
      };
      maps.projects.set(id, project);
      return { ok: true, value: project };
    },
    async getProject(ownerId: string, projectId: string) {
      return ownedProject(ownerId, projectId);
    },
    async updateProject(
      ownerId: string,
      projectId: string,
      input: UpdateProjectRequest,
    ): Promise<RepoResult<ProjectDto>> {
      const found = ownedProject(ownerId, projectId);
      if (!found.ok) return found;
      if (input.expectedRevision !== undefined && found.value.revision !== input.expectedRevision) {
        return fail('CONFLICT', 'Project has been modified. Refresh before saving.');
      }
      const updated: ProjectDto = {
        ...found.value,
        name: input.name !== undefined ? input.name.trim() : found.value.name,
        description: input.description !== undefined ? input.description : found.value.description,
        aspectRatio: input.aspectRatio ?? found.value.aspectRatio,
        status: input.status ?? found.value.status,
        revision: found.value.revision + 1,
        updatedAt: new Date().toISOString(),
      };
      maps.projects.set(projectId, updated);
      return { ok: true, value: updated };
    },
    async deleteProject(ownerId: string, projectId: string): Promise<RepoResult<{ id: string }>> {
      const found = ownedProject(ownerId, projectId);
      if (!found.ok) return found;
      maps.projects.delete(projectId);
      for (const [id, asset] of maps.assets)
        if (asset.projectId === projectId) maps.assets.delete(id);
      for (const [id, clip] of maps.clips) if (clip.projectId === projectId) maps.clips.delete(id);
      for (const [id, cap] of maps.captions)
        if (cap.projectId === projectId) maps.captions.delete(id);
      maps.exportConfigs.delete(projectId);
      return { ok: true, value: { id: projectId } };
    },
    async listAssets(ownerId: string, projectId: string): Promise<RepoResult<MediaAssetDto[]>> {
      const found = ownedProject(ownerId, projectId);
      if (!found.ok) return found;
      return {
        ok: true,
        value: [...maps.assets.values()].filter((a) => a.projectId === projectId),
      };
    },
    async createAsset(
      ownerId: string,
      projectId: string,
      input: CreateMediaAssetRequest,
    ): Promise<RepoResult<MediaAssetDto>> {
      const found = ownedProject(ownerId, projectId);
      if (!found.ok) return found;
      const asset: MediaAssetDto = {
        id: crypto.randomUUID(),
        ownerId,
        projectId,
        originalFilename: input.originalFilename.trim(),
        mimeType: input.mimeType,
        fileSize: input.fileSize,
        durationMs: input.durationMs,
        width: input.width ?? null,
        height: input.height ?? null,
        storageRef: input.storageRef ?? null,
        status: input.storageRef ? 'ready' : 'pending_upload',
        createdAt: new Date().toISOString(),
      };
      maps.assets.set(asset.id, asset);
      return { ok: true, value: asset };
    },
    async updateAsset(
      ownerId: string,
      assetId: string,
      input: UpdateMediaAssetRequest,
    ): Promise<RepoResult<MediaAssetDto>> {
      const asset = maps.assets.get(assetId);
      if (!asset) return fail('NOT_FOUND', 'Asset not found.');
      if (asset.ownerId !== ownerId) return fail('FORBIDDEN', 'Access denied.');
      const updated: MediaAssetDto = {
        ...asset,
        originalFilename: input.originalFilename?.trim() ?? asset.originalFilename,
        storageRef: input.storageRef !== undefined ? input.storageRef : asset.storageRef,
        status: input.status ?? asset.status,
      };
      maps.assets.set(assetId, updated);
      return { ok: true, value: updated };
    },
    async deleteAsset(ownerId: string, assetId: string): Promise<RepoResult<{ id: string }>> {
      const asset = maps.assets.get(assetId);
      if (!asset) return fail('NOT_FOUND', 'Asset not found.');
      if (asset.ownerId !== ownerId) return fail('FORBIDDEN', 'Access denied.');
      maps.assets.delete(assetId);
      return { ok: true, value: { id: assetId } };
    },
  };
}
