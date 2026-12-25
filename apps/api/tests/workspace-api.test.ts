import { describe, expect, it } from 'vitest';

import { createApp } from '../src/app';
import { createMemoryWorkspaceRepository } from '../src/repositories/memory-workspace.repository';

const userA = { id: 'user-a', name: 'Alice', email: 'alice@example.com', imageUrl: null };
const userB = { id: 'user-b', name: 'Bob', email: 'bob@example.com', imageUrl: null };
const ORIGIN = 'http://127.0.0.1:8787';

function createTestApp() {
  const repository = createMemoryWorkspaceRepository();
  const app = createApp({
    repository,
    resolveSession: async (request) => {
      const auth = request.headers.get('Authorization');
      if (auth === 'Bearer token-a') return userA;
      if (auth === 'Bearer token-b') return userB;
      return null;
    },
  });
  return (path: string, init?: RequestInit) => app.fetch(new Request(`${ORIGIN}${path}`, init), {});
}

describe('Phase 04 workspace API', () => {
  it('serves root /health and rejects unauthenticated protected requests', async () => {
    const req = createTestApp();
    const health = await req('/health');
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({ status: 'ok', service: 'cutflow-api' });

    const unauth = await req('/api/v1/projects');
    expect(unauth.status).toBe(401);
    const body = (await unauth.json()) as { error: { code: string; requestId: string } };
    expect(body.error.code).toBe('UNAUTHORIZED');
    expect(body.error.requestId).toBeTruthy();
  });

  it('supports project CRUD, pagination, and revision conflict detection', async () => {
    const req = createTestApp();
    const auth = { Authorization: 'Bearer token-a', 'Content-Type': 'application/json' };

    const me = await req('/api/v1/auth/me', { headers: auth });
    expect(me.status).toBe(200);
    expect(await me.json()).toEqual({ user: userA });

    const createdRes = await req('/api/v1/projects', {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ name: 'Launch Video', aspectRatio: '9:16' }),
    });
    expect(createdRes.status).toBe(201);
    const created = (await createdRes.json()) as { id: string; revision: number };
    expect(created.revision).toBe(1);

    const listRes = await req('/api/v1/projects?limit=10&offset=0', { headers: auth });
    expect(listRes.status).toBe(200);
    expect(((await listRes.json()) as { total: number }).total).toBe(1);

    const updatedRes = await req(`/api/v1/projects/${created.id}`, {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ name: 'Launch Video v2', expectedRevision: 1 }),
    });
    expect(updatedRes.status).toBe(200);
    expect(((await updatedRes.json()) as { revision: number }).revision).toBe(2);

    const conflictRes = await req(`/api/v1/projects/${created.id}`, {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ name: 'Stale edit', expectedRevision: 1 }),
    });
    expect(conflictRes.status).toBe(409);
  });

  it('prevents cross-user access and rejects device-local media URIs', async () => {
    const req = createTestApp();
    const authA = { Authorization: 'Bearer token-a', 'Content-Type': 'application/json' };
    const authB = { Authorization: 'Bearer token-b', 'Content-Type': 'application/json' };

    const projectRes = await req('/api/v1/projects', {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({ name: 'Private Draft' }),
    });
    const project = (await projectRes.json()) as { id: string };

    const forbidden = await req(`/api/v1/projects/${project.id}`, { headers: authB });
    expect(forbidden.status).toBe(403);

    const badAsset = await req(`/api/v1/projects/${project.id}/assets`, {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({
        originalFilename: 'clip.mp4',
        mimeType: 'video/mp4',
        fileSize: 1024,
        durationMs: 5000,
        storageRef: 'file:///storage/emulated/0/DCIM/clip.mp4',
      }),
    });
    expect(badAsset.status).toBe(400);

    const assetRes = await req(`/api/v1/projects/${project.id}/assets`, {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({
        originalFilename: 'clip.mp4',
        mimeType: 'video/mp4',
        fileSize: 1024,
        durationMs: 5000,
      }),
    });
    expect(assetRes.status).toBe(201);
    const asset = (await assetRes.json()) as { id: string };

    const badClip = await req(`/api/v1/projects/${project.id}/clips`, {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({
        sourceAssetId: asset.id,
        name: 'Bad Range',
        startMs: 3000,
        endMs: 2000,
        displayOrder: 0,
      }),
    });
    expect(badClip.status).toBe(400);

    const clipRes = await req(`/api/v1/projects/${project.id}/clips`, {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({
        sourceAssetId: asset.id,
        name: 'Intro',
        startMs: 0,
        endMs: 4000,
        displayOrder: 0,
        role: 'Main',
      }),
    });
    expect(clipRes.status).toBe(201);

    const captionRes = await req(`/api/v1/projects/${project.id}/captions`, {
      method: 'POST',
      headers: authA,
      body: JSON.stringify({
        text: 'Hello Cutflow',
        startMs: 0,
        endMs: 2000,
        displayOrder: 0,
      }),
    });
    expect(captionRes.status).toBe(201);

    const exportRes = await req(`/api/v1/projects/${project.id}/export-config`, {
      method: 'PUT',
      headers: authA,
      body: JSON.stringify({
        resolution: '1080p',
        format: 'MP4',
        frameRate: '30 fps',
        quality: 'High',
        outputFilename: 'private-draft.mp4',
      }),
    });
    expect(exportRes.status).toBe(200);
  });
});
