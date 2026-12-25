import {
  AUTH_ME_PATH,
  HEALTH_PATH,
  PROJECTS_PATH,
  isAuthMeResponse,
  isExportConfigDto,
  isHealthResponse,
  isProjectDto,
  type AuthMeResponse,
  type CreateProjectRequest,
  type ExportConfigDto,
  type HealthResponse,
  type ProjectDto,
  type UpdateProjectRequest,
  type UpsertExportConfigRequest,
} from '@cutflow/contracts';

import { getApiOrigin } from '@/services/api-origin';
import type { ApiRequestOptions, ApiResult } from '@/types/api';

async function requestJson<T>(
  path: string,
  isResponse: (value: unknown) => value is T,
  options: ApiRequestOptions = {},
): Promise<ApiResult<T>> {
  let origin: string;
  try {
    origin = getApiOrigin();
  } catch {
    return { ok: false, error: { kind: 'configuration' } };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 10_000);
  const signal = options.signal ?? controller.signal;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${origin}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal,
    });
  } catch {
    return { ok: false, error: { kind: 'network' } };
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    return {
      ok: false,
      error: {
        kind: 'http',
        status: response.status,
        requestId: response.headers.get('X-Request-Id'),
      },
    };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { ok: false, error: { kind: 'invalid-response' } };
  }

  if (!isResponse(payload)) {
    return { ok: false, error: { kind: 'invalid-response' } };
  }

  return { ok: true, data: payload };
}

export function getHealth(): Promise<ApiResult<HealthResponse>> {
  return requestJson(HEALTH_PATH, isHealthResponse);
}

export function getCurrentUser(token: string): Promise<ApiResult<AuthMeResponse>> {
  return requestJson(AUTH_ME_PATH, isAuthMeResponse, { token });
}

export function createProjectRemote(
  token: string,
  body: CreateProjectRequest,
): Promise<ApiResult<ProjectDto>> {
  return requestJson(PROJECTS_PATH, isProjectDto, { method: 'POST', token, body });
}

export function updateProjectRemote(
  token: string,
  projectId: string,
  body: UpdateProjectRequest,
): Promise<ApiResult<ProjectDto>> {
  return requestJson(`${PROJECTS_PATH}/${encodeURIComponent(projectId)}`, isProjectDto, {
    method: 'PATCH',
    token,
    body,
  });
}

export function upsertExportConfigRemote(
  token: string,
  projectId: string,
  body: UpsertExportConfigRequest,
): Promise<ApiResult<ExportConfigDto>> {
  return requestJson(
    `${PROJECTS_PATH}/${encodeURIComponent(projectId)}/export-config`,
    isExportConfigDto,
    { method: 'PUT', token, body },
  );
}
