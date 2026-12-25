import { describe, expect, it } from 'vitest';

import worker from '../src/index';
import {
  DEFAULT_MULTIPART_PART_SIZE,
  SINGLE_PART_THRESHOLD_BYTES,
} from '../src/modules/upload/upload.constants';
import {
  calculatePartCount,
  canTransitionUploadStatus,
  selectPartSize,
  selectUploadMode,
} from '../src/modules/upload/upload.utils';
import { buildSourceObjectKey, createR2PresignedUrl } from '../src/utils/r2';

const ORIGIN = 'https://cutflow.example';

describe('Phase 05 R2 & Upload system', () => {
  it('builds ownership-scoped R2 object keys', () => {
    const key = buildSourceObjectKey('user-1', 'proj-2', 'asset-3');
    expect(key).toBe('users/user-1/projects/proj-2/sources/asset-3');
  });

  it('selects single-part vs multipart thresholds accurately', () => {
    expect(selectUploadMode(SINGLE_PART_THRESHOLD_BYTES)).toBe('single');
    expect(selectUploadMode(SINGLE_PART_THRESHOLD_BYTES + 1)).toBe('multipart');
    expect(selectPartSize(1024)).toBe(1024);
    expect(selectPartSize(SINGLE_PART_THRESHOLD_BYTES + 1)).toBe(DEFAULT_MULTIPART_PART_SIZE);
    expect(calculatePartCount(20 * 1024 * 1024, 8 * 1024 * 1024)).toBe(3);
  });

  it('enforces valid upload status state transitions', () => {
    expect(canTransitionUploadStatus('PENDING', 'UPLOADING')).toBe(true);
    expect(canTransitionUploadStatus('UPLOADING', 'PAUSED')).toBe(true);
    expect(canTransitionUploadStatus('PAUSED', 'UPLOADING')).toBe(true);
    expect(canTransitionUploadStatus('COMPLETING', 'COMPLETED')).toBe(true);
    expect(canTransitionUploadStatus('COMPLETED', 'CANCELLED')).toBe(false);
    expect(canTransitionUploadStatus('CANCELLED', 'UPLOADING')).toBe(false);
    expect(canTransitionUploadStatus('EXPIRED', 'COMPLETED')).toBe(false);
  });

  it('generates SigV4 presigned URLs for R2 without Node SDK dependencies', async () => {
    const url = await createR2PresignedUrl({
      config: {
        accountId: 'acc123',
        bucketName: 'cutflow-media',
        accessKeyId: 'AKIAEXAMPLE',
        secretAccessKey: 'SECRETEXAMPLE',
      },
      method: 'PUT',
      objectKey: 'users/u1/projects/p1/sources/a1',
      expiresInSeconds: 900,
      query: { partNumber: '1', uploadId: 'mp-123' },
      now: new Date('2026-12-25T00:00:00.000Z'),
    });

    expect(url).toContain('https://acc123.r2.cloudflarestorage.com/cutflow-media/');
    expect(url).toContain('X-Amz-Algorithm=AWS4-HMAC-SHA256');
    expect(url).toContain('X-Amz-Expires=900');
    expect(url).toContain('X-Amz-Signature=');
    expect(url).toContain('partNumber=1');
    expect(url).toContain('uploadId=mp-123');
  });

  it('registers upload and download routes in OpenAPI 3.1 and protects them with 401', async () => {
    const specRes = await worker.fetch(new Request(`${ORIGIN}/openapi.json`), {});
    expect(specRes.status).toBe(200);
    const spec = (await specRes.json()) as { paths: Record<string, unknown> };
    expect(spec.paths['/api/v1/projects/{projectId}/uploads']).toBeTruthy();
    expect(spec.paths['/api/v1/uploads/{uploadId}']).toBeTruthy();
    expect(spec.paths['/api/v1/uploads/{uploadId}/parts']).toBeTruthy();
    expect(spec.paths['/api/v1/uploads/{uploadId}/complete']).toBeTruthy();
    expect(spec.paths['/api/v1/uploads/{uploadId}/cancel']).toBeTruthy();
    expect(spec.paths['/api/v1/assets/{id}']).toBeTruthy();
    expect(spec.paths['/api/v1/assets/{id}/download-url']).toBeTruthy();

    const unauth = await worker.fetch(
      new Request(`${ORIGIN}/api/v1/projects/123e4567-e89b-12d3-a456-426614174000/uploads`, {
        method: 'POST',
      }),
      {},
    );
    expect(unauth.status).toBe(401);
  });
});
