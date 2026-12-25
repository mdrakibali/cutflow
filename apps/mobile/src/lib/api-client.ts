import { HEALTH_PATH, isHealthResponse, type HealthResponse } from '@cutflow/contracts';

import { getApiOrigin } from '@/config/env.config';

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { kind: 'configuration' | 'network' | 'invalid-response' } }
  | { ok: false; error: { kind: 'http'; status: number; requestId: string | null } };

async function requestJson<T>(
  path: string,
  isResponse: (value: unknown) => value is T,
): Promise<ApiResult<T>> {
  let origin: string;
  try {
    origin = getApiOrigin();
  } catch {
    return { ok: false, error: { kind: 'configuration' } };
  }

  let response: Response;
  try {
    response = await fetch(`${origin}${path}`, { headers: { Accept: 'application/json' } });
  } catch {
    return { ok: false, error: { kind: 'network' } };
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
