import type {
  CaptionDto,
  ClipDto,
  CreateCaptionRequest,
  CreateClipRequest,
  ExportConfigDto,
  MediaAssetDto,
  ProjectDto,
  UpdateCaptionRequest,
  UpdateClipRequest,
  UpsertExportConfigRequest,
} from '@cutflow/contracts';

import type { RepoResult } from './workspace-repository.type';

export type MemoryStoreMaps = {
  projects: Map<string, ProjectDto>;
  assets: Map<string, MediaAssetDto>;
  clips: Map<string, ClipDto>;
  captions: Map<string, CaptionDto>;
  exportConfigs: Map<string, ExportConfigDto>;
};

function fail(code: 'NOT_FOUND' | 'FORBIDDEN' | 'CONFLICT' | 'BAD_REQUEST', message: string) {
  return { ok: false as const, code, message };
}

export function createMemoryEditorHandlers(
  maps: MemoryStoreMaps,
  ownedProject: (ownerId: string, projectId: string) => RepoResult<ProjectDto>,
) {
  return {
    async listClips(ownerId: string, projectId: string): Promise<RepoResult<ClipDto[]>> {
      const found = ownedProject(ownerId, projectId);
      if (!found.ok) return found;
      return {
        ok: true,
        value: [...maps.clips.values()]
          .filter((c) => c.projectId === projectId)
          .sort((a, b) => a.displayOrder - b.displayOrder),
      };
    },
    async createClip(
      ownerId: string,
      projectId: string,
      input: CreateClipRequest,
    ): Promise<RepoResult<ClipDto>> {
      const found = ownedProject(ownerId, projectId);
      if (!found.ok) return found;
      const asset = maps.assets.get(input.sourceAssetId);
      if (!asset || asset.projectId !== projectId) {
        return fail('BAD_REQUEST', 'Source asset does not belong to project.');
      }
      const now = new Date().toISOString();
      const clip: ClipDto = {
        id: crypto.randomUUID(),
        projectId,
        ...input,
        name: input.name.trim(),
        role: input.role ?? 'Retake',
        createdAt: now,
        updatedAt: now,
      };
      maps.clips.set(clip.id, clip);
      return { ok: true, value: clip };
    },
    async updateClip(
      ownerId: string,
      clipId: string,
      input: UpdateClipRequest,
    ): Promise<RepoResult<ClipDto>> {
      const clip = maps.clips.get(clipId);
      if (!clip) return fail('NOT_FOUND', 'Clip not found.');
      const found = ownedProject(ownerId, clip.projectId);
      if (!found.ok) return found;
      const startMs = input.startMs ?? clip.startMs;
      const endMs = input.endMs ?? clip.endMs;
      if (endMs <= startMs) return fail('BAD_REQUEST', 'Invalid clip range.');
      const updated: ClipDto = {
        ...clip,
        name: input.name?.trim() ?? clip.name,
        startMs,
        endMs,
        displayOrder: input.displayOrder ?? clip.displayOrder,
        role: input.role ?? clip.role,
        updatedAt: new Date().toISOString(),
      };
      maps.clips.set(clipId, updated);
      return { ok: true, value: updated };
    },
    async deleteClip(ownerId: string, clipId: string): Promise<RepoResult<{ id: string }>> {
      const clip = maps.clips.get(clipId);
      if (!clip) return fail('NOT_FOUND', 'Clip not found.');
      const found = ownedProject(ownerId, clip.projectId);
      if (!found.ok) return found;
      maps.clips.delete(clipId);
      return { ok: true, value: { id: clipId } };
    },
    async listCaptions(ownerId: string, projectId: string): Promise<RepoResult<CaptionDto[]>> {
      const found = ownedProject(ownerId, projectId);
      if (!found.ok) return found;
      return {
        ok: true,
        value: [...maps.captions.values()]
          .filter((c) => c.projectId === projectId)
          .sort((a, b) => a.displayOrder - b.displayOrder),
      };
    },
    async createCaption(
      ownerId: string,
      projectId: string,
      input: CreateCaptionRequest,
    ): Promise<RepoResult<CaptionDto>> {
      const found = ownedProject(ownerId, projectId);
      if (!found.ok) return found;
      const caption: CaptionDto = {
        id: crypto.randomUUID(),
        projectId,
        clipId: input.clipId ?? null,
        text: input.text,
        startMs: input.startMs,
        endMs: input.endMs,
        style: input.style ?? 'Clean',
        displayOrder: input.displayOrder,
      };
      maps.captions.set(caption.id, caption);
      return { ok: true, value: caption };
    },
    async updateCaption(
      ownerId: string,
      captionId: string,
      input: UpdateCaptionRequest,
    ): Promise<RepoResult<CaptionDto>> {
      const caption = maps.captions.get(captionId);
      if (!caption) return fail('NOT_FOUND', 'Caption not found.');
      const found = ownedProject(ownerId, caption.projectId);
      if (!found.ok) return found;
      const startMs = input.startMs ?? caption.startMs;
      const endMs = input.endMs ?? caption.endMs;
      if (endMs <= startMs) return fail('BAD_REQUEST', 'Invalid caption range.');
      const updated: CaptionDto = {
        ...caption,
        text: input.text ?? caption.text,
        startMs,
        endMs,
        style: input.style ?? caption.style,
        displayOrder: input.displayOrder ?? caption.displayOrder,
      };
      maps.captions.set(captionId, updated);
      return { ok: true, value: updated };
    },
    async deleteCaption(ownerId: string, captionId: string): Promise<RepoResult<{ id: string }>> {
      const caption = maps.captions.get(captionId);
      if (!caption) return fail('NOT_FOUND', 'Caption not found.');
      const found = ownedProject(ownerId, caption.projectId);
      if (!found.ok) return found;
      maps.captions.delete(captionId);
      return { ok: true, value: { id: captionId } };
    },
    async getExportConfig(
      ownerId: string,
      projectId: string,
    ): Promise<RepoResult<ExportConfigDto | null>> {
      const found = ownedProject(ownerId, projectId);
      if (!found.ok) return found;
      return { ok: true, value: maps.exportConfigs.get(projectId) ?? null };
    },
    async upsertExportConfig(
      ownerId: string,
      projectId: string,
      input: UpsertExportConfigRequest,
    ): Promise<RepoResult<ExportConfigDto>> {
      const found = ownedProject(ownerId, projectId);
      if (!found.ok) return found;
      const existing = maps.exportConfigs.get(projectId);
      const config: ExportConfigDto = {
        id: existing?.id ?? crypto.randomUUID(),
        projectId,
        resolution: input.resolution,
        format: input.format,
        frameRate: input.frameRate,
        quality: input.quality,
        outputFilename: input.outputFilename.trim(),
        updatedAt: new Date().toISOString(),
      };
      maps.exportConfigs.set(projectId, config);
      return { ok: true, value: config };
    },
  };
}
