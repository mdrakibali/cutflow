import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export async function withTempJobDir<T>(
  jobId: string,
  work: (dir: string) => Promise<T>,
): Promise<T> {
  const safePrefix = jobId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'job';
  const dir = await mkdtemp(join(tmpdir(), `cutflow-${safePrefix}-`));
  try {
    return await work(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
