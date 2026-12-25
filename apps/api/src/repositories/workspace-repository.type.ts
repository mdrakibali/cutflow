import type {
  CaptionDto,
  ClipDto,
  CreateCaptionRequest,
  CreateClipRequest,
  CreateMediaAssetRequest,
  CreateProjectRequest,
  ExportConfigDto,
  MediaAssetDto,
  PaginatedResponse,
  PaginationQuery,
  ProjectDto,
  UpdateCaptionRequest,
  UpdateClipRequest,
  UpdateMediaAssetRequest,
  UpdateProjectRequest,
  UpsertExportConfigRequest,
} from '@cutflow/contracts';

export type RepoResult<T> =
  | { ok: true; value: T }
  | { ok: false; code: 'NOT_FOUND' | 'FORBIDDEN' | 'CONFLICT' | 'BAD_REQUEST'; message: string };

export interface WorkspaceRepository {
  listProjects(ownerId: string, page: PaginationQuery): Promise<PaginatedResponse<ProjectDto>>;
  createProject(ownerId: string, input: CreateProjectRequest): Promise<RepoResult<ProjectDto>>;
  getProject(ownerId: string, projectId: string): Promise<RepoResult<ProjectDto>>;
  updateProject(
    ownerId: string,
    projectId: string,
    input: UpdateProjectRequest,
  ): Promise<RepoResult<ProjectDto>>;
  deleteProject(ownerId: string, projectId: string): Promise<RepoResult<{ id: string }>>;

  listAssets(ownerId: string, projectId: string): Promise<RepoResult<MediaAssetDto[]>>;
  createAsset(
    ownerId: string,
    projectId: string,
    input: CreateMediaAssetRequest,
  ): Promise<RepoResult<MediaAssetDto>>;
  updateAsset(
    ownerId: string,
    assetId: string,
    input: UpdateMediaAssetRequest,
  ): Promise<RepoResult<MediaAssetDto>>;
  deleteAsset(ownerId: string, assetId: string): Promise<RepoResult<{ id: string }>>;

  listClips(ownerId: string, projectId: string): Promise<RepoResult<ClipDto[]>>;
  createClip(
    ownerId: string,
    projectId: string,
    input: CreateClipRequest,
  ): Promise<RepoResult<ClipDto>>;
  updateClip(
    ownerId: string,
    clipId: string,
    input: UpdateClipRequest,
  ): Promise<RepoResult<ClipDto>>;
  deleteClip(ownerId: string, clipId: string): Promise<RepoResult<{ id: string }>>;

  listCaptions(ownerId: string, projectId: string): Promise<RepoResult<CaptionDto[]>>;
  createCaption(
    ownerId: string,
    projectId: string,
    input: CreateCaptionRequest,
  ): Promise<RepoResult<CaptionDto>>;
  updateCaption(
    ownerId: string,
    captionId: string,
    input: UpdateCaptionRequest,
  ): Promise<RepoResult<CaptionDto>>;
  deleteCaption(ownerId: string, captionId: string): Promise<RepoResult<{ id: string }>>;

  getExportConfig(ownerId: string, projectId: string): Promise<RepoResult<ExportConfigDto | null>>;
  upsertExportConfig(
    ownerId: string,
    projectId: string,
    input: UpsertExportConfigRequest,
  ): Promise<RepoResult<ExportConfigDto>>;
}
