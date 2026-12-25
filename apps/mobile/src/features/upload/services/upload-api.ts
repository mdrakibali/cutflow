import type { UploadPartRecord } from '@/features/upload/types/upload';
import { getApiOrigin } from '@/services/api-origin';
import type { ApiResult } from '@/types/api';

async function requestUploadApi<T>(
  path: string,
  token: string,
  init: { method: 'GET' | 'POST'; body?: unknown },
): Promise<ApiResult<T>> {
  let origin: string;
  try {
    origin = getApiOrigin();
  } catch {
    return { ok: false, error: { kind: 'configuration' } };
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(`${origin}${path}`, {
      method: init.method,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: controller.signal,
    });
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
    const payload = (await response.json()) as { data: T };
    return { ok: true, data: payload.data };
  } catch {
    return { ok: false, error: { kind: 'network' } };
  } finally {
    clearTimeout(timeout);
  }
}

export function initUploadRemote(
  token: string,
  projectId: string,
  body: { originalFilename: string; mimeType: string; fileSize: number; durationMs?: number },
) {
  return requestUploadApi(`/api/v1/projects/${encodeURIComponent(projectId)}/uploads`, token, {
    method: 'POST',
    body,
  });
}

export function authorizeUploadPartsRemote(token: string, uploadId: string, partNumbers: number[]) {
  return requestUploadApi(`/api/v1/uploads/${encodeURIComponent(uploadId)}/parts`, token, {
    method: 'POST',
    body: { partNumbers },
  });
}

export function completeUploadRemote(token: string, uploadId: string, parts?: UploadPartRecord[]) {
  return requestUploadApi(`/api/v1/uploads/${encodeURIComponent(uploadId)}/complete`, token, {
    method: 'POST',
    body: { parts },
  });
}

export function cancelUploadRemote(token: string, uploadId: string) {
  return requestUploadApi(`/api/v1/uploads/${encodeURIComponent(uploadId)}/cancel`, token, {
    method: 'POST',
  });
}
