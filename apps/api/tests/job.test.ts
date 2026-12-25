import { describe, expect, it } from 'vitest';

import worker from '../src/index';
import {
  buildJobOutputKey,
  canTransitionJobStatus,
  clampProgress,
} from '../src/modules/job/job.utils';

const ORIGIN = 'https://cutflow.example';

describe('Phase 06 processing job module', () => {
  it('enforces valid job status state transitions', () => {
    expect(canTransitionJobStatus('QUEUED', 'RUNNING')).toBe(true);
    expect(canTransitionJobStatus('RUNNING', 'COMPLETED')).toBe(true);
    expect(canTransitionJobStatus('RUNNING', 'CANCEL_REQUESTED')).toBe(true);
    expect(canTransitionJobStatus('CANCEL_REQUESTED', 'CANCELLED')).toBe(true);
    expect(canTransitionJobStatus('COMPLETED', 'CANCELLED')).toBe(false);
    expect(canTransitionJobStatus('COMPLETED', 'RUNNING')).toBe(false);
    expect(canTransitionJobStatus('FAILED', 'QUEUED')).toBe(true);
    expect(canTransitionJobStatus('CANCELLED', 'QUEUED')).toBe(true);
  });

  it('clamps progress values and builds scoped output keys', () => {
    expect(clampProgress(-10)).toBe(0);
    expect(clampProgress(45.6)).toBe(46);
    expect(clampProgress(150)).toBe(100);
    expect(clampProgress(Number.NaN)).toBe(0);

    expect(buildJobOutputKey('u1', 'p1', 'j1', 'mp4')).toBe('users/u1/projects/p1/exports/j1.mp4');
    expect(buildJobOutputKey('u1', 'p1', 'j2', 'jpg')).toBe(
      'users/u1/projects/p1/thumbnails/j2.jpg',
    );
  });

  it('registers all job routes in OpenAPI 3.1 and protects them with 401', async () => {
    const specRes = await worker.fetch(new Request(`${ORIGIN}/openapi.json`), {});
    expect(specRes.status).toBe(200);
    const spec = (await specRes.json()) as { paths: Record<string, unknown> };
    expect(spec.paths['/api/v1/projects/{projectId}/jobs']).toBeTruthy();
    expect(spec.paths['/api/v1/jobs/{jobId}']).toBeTruthy();
    expect(spec.paths['/api/v1/jobs/{jobId}/cancel']).toBeTruthy();
    expect(spec.paths['/api/v1/jobs/{jobId}/retry']).toBeTruthy();
    expect(spec.paths['/api/v1/jobs/{jobId}/outputs']).toBeTruthy();

    const unauth = await worker.fetch(
      new Request(`${ORIGIN}/api/v1/projects/123e4567-e89b-12d3-a456-426614174000/jobs`, {
        method: 'POST',
      }),
      {},
    );
    expect(unauth.status).toBe(401);
  });
});
