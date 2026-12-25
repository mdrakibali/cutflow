import { HEALTH_PATH, isHealthResponse } from '@cutflow/contracts';
import { describe, expect, it } from 'vitest';

import { createApp } from '../src/app';
import worker from '../src/index';

const WORKER_ORIGIN = 'https://cutflow.example';
const BROWSER_ORIGIN = 'http://localhost:8081';

describe('GET /api/v1/health', () => {
  it('serves the public health contract as uncached JSON', async () => {
    expect(HEALTH_PATH).toBe('/api/v1/health');
    const response = await worker.fetch(new Request(`${WORKER_ORIGIN}/api/v1/health`), {});

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toMatch(/^application\/json\b/);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get('X-Request-Id')).toMatch(/^[\da-f-]{36}$/);
    const payload: unknown = await response.json();
    expect(payload).toEqual({ status: 'ok', service: 'cutflow-api' });
    expect(isHealthResponse(payload)).toBe(true);
  });

  it('returns a correlated JSON 404 for an unversioned path or unsupported method', async () => {
    const responses = await Promise.all([
      worker.fetch(new Request(`${WORKER_ORIGIN}/unknown-path`), {}),
      worker.fetch(new Request(`${WORKER_ORIGIN}${HEALTH_PATH}`, { method: 'POST' }), {}),
    ]);

    for (const response of responses) {
      expect(response.status).toBe(404);
      const requestId = response.headers.get('X-Request-Id');
      expect(requestId).toMatch(/^[\da-f-]{36}$/);
      expect(await response.json()).toEqual({
        error: { code: 'NOT_FOUND', message: 'Route not found.', requestId },
      });
    }
  });

  it('allows preflight from a configured development origin', async () => {
    const origin = 'http://192.0.2.10:8081';
    const request = new Request(`${WORKER_ORIGIN}${HEALTH_PATH}`, {
      method: 'OPTIONS',
      headers: { Origin: origin, 'Access-Control-Request-Method': 'GET' },
    });
    const response = await worker.fetch(request, {
      APP_ENV: 'development',
      DEV_CORS_ORIGINS: `${BROWSER_ORIGIN}, ${origin}`,
    });

    expect(response.status).toBe(204);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(origin);
    expect(response.headers.get('Access-Control-Allow-Methods')).toBe('GET');
    expect(response.headers.get('Access-Control-Allow-Credentials')).toBeNull();
  });

  it('grants no browser access to unlisted development origins or when CORS is disabled', async () => {
    const health = `${WORKER_ORIGIN}${HEALTH_PATH}`;
    const responses = await Promise.all([
      worker.fetch(new Request(health, { headers: { Origin: 'https://unlisted.example' } }), {
        APP_ENV: 'development',
      }),
      worker.fetch(new Request(health, { headers: { Origin: BROWSER_ORIGIN } }), {
        APP_ENV: 'production',
      }),
    ]);

    for (const response of responses) {
      expect(response.status).toBe(200);
      expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
    }
  });
});

it('returns a correlated, safe JSON error when a handler throws', async () => {
  const app = createApp().get('/api/v1/failing-handler', () => {
    throw new Error('Internal failure detail');
  });
  const response = await app.fetch(new Request(`${WORKER_ORIGIN}/api/v1/failing-handler`), {});

  expect(response.status).toBe(500);
  const requestId = response.headers.get('X-Request-Id');
  expect(requestId).toMatch(/^[\da-f-]{36}$/);
  expect(await response.json()).toEqual({
    error: { code: 'INTERNAL_ERROR', message: 'Internal server error.', requestId },
  });
});
