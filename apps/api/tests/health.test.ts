import { describe, expect, it } from 'vitest';

import { createApp } from '../src/app';
import worker from '../src/index';
import {
  createRandomToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from '../src/modules/auth/auth.utils';

const ORIGIN = 'https://cutflow.example';

describe('Cutflow OpenAPI & D1 Worker API', () => {
  it('serves /health and /api/v1/health with no-store and request ID', async () => {
    const rootRes = await worker.fetch(new Request(`${ORIGIN}/health`), {});
    expect(rootRes.status).toBe(200);
    expect(rootRes.headers.get('Cache-Control')).toBe('no-store');
    expect(rootRes.headers.get('X-Request-Id')).toMatch(/^[\da-f-]{36}$/);
    expect(await rootRes.json()).toEqual({ status: 'ok', service: 'cutflow-api' });

    const v1Res = await worker.fetch(new Request(`${ORIGIN}/api/v1/health`), {});
    expect(v1Res.status).toBe(200);
    expect(await v1Res.json()).toEqual({
      status: 'ok',
      service: 'cutflow-api',
      database: { engine: 'Cloudflare D1', configured: false },
    });
  });

  it('serves OpenAPI 3.1 spec at /openapi.json and Scalar UI at /reference', async () => {
    const specRes = await worker.fetch(new Request(`${ORIGIN}/openapi.json`), {});
    expect(specRes.status).toBe(200);
    const spec = (await specRes.json()) as { openapi: string; paths: Record<string, unknown> };
    expect(spec.openapi).toBe('3.1.0');
    expect(spec.paths['/api/v1/projects']).toBeTruthy();
    expect(spec.paths['/api/v1/auth/me']).toBeTruthy();
    expect(spec.paths['/api/v1/auth/register']).toBeTruthy();
    expect(spec.paths['/api/v1/auth/login']).toBeTruthy();
    expect(spec.paths['/api/v1/auth/logout']).toBeTruthy();
    expect(spec.paths['/api/v1/auth/forgot-password']).toBeTruthy();
    expect(spec.paths['/api/v1/auth/reset-password']).toBeTruthy();

    const refRes = await worker.fetch(new Request(`${ORIGIN}/reference`), {});
    expect(refRes.status).toBe(200);
    expect(refRes.headers.get('Content-Type')).toContain('text/html');
  });

  it('returns standard 404 envelope for unknown routes', async () => {
    const res = await worker.fetch(new Request(`${ORIGIN}/unknown`), {});
    expect(res.status).toBe(404);
    const body = (await res.json()) as { success: boolean; statusCode: number; requestId: string };
    expect(body.success).toBe(false);
    expect(body.statusCode).toBe(404);
    expect(body.requestId).toMatch(/^[\da-f-]{36}$/);
  });

  it('fails closed with 401 on protected routes when unauthenticated', async () => {
    const res = await worker.fetch(new Request(`${ORIGIN}/api/v1/projects`), {});
    expect(res.status).toBe(401);
    const body = (await res.json()) as { success: boolean; statusCode: number };
    expect(body.success).toBe(false);
    expect(body.statusCode).toBe(401);
  });

  it('allows authenticated /api/v1/auth/me with unified response envelope', async () => {
    const app = createApp(async (req) =>
      req.headers.get('Authorization') === 'Bearer valid'
        ? { id: 'user-1', name: 'Alice', email: 'alice@example.com', image: null }
        : null,
    );
    const res = await app.fetch(
      new Request(`${ORIGIN}/api/v1/auth/me`, { headers: { Authorization: 'Bearer valid' } }),
      {},
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      success: boolean;
      statusCode: number;
      data: { id: string; email: string };
    };
    expect(body.success).toBe(true);
    expect(body.statusCode).toBe(200);
    expect(body.data.id).toBe('user-1');
  });

  it('hashes and verifies passwords and session tokens securely', async () => {
    const hash = await hashPassword('StrongPass123!');
    expect(hash).toContain(':');
    expect(await verifyPassword('StrongPass123!', hash)).toBe(true);
    expect(await verifyPassword('WrongPass123!', hash)).toBe(false);

    const token = createRandomToken(32);
    const tokenHash = await hashToken(token);
    expect(token.length).toBe(64);
    expect(tokenHash).not.toBe(token);
  });

  it('handles unhandled errors safely with 500 envelope', async () => {
    const app = createApp().get('/api/v1/fail', () => {
      throw new Error('secret detail');
    });
    const res = await app.fetch(new Request(`${ORIGIN}/api/v1/fail`), {});
    expect(res.status).toBe(500);
    const body = (await res.json()) as { success: boolean; message: string };
    expect(body.success).toBe(false);
    expect(body.message).toBe('Internal server error');
  });
});
