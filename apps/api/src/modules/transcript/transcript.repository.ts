import { asc, desc, eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { transcripts, transcriptSegments } from '../../db/schema';
import type { TranscriptEntity, TranscriptSegmentEntity } from './transcript.interface';

export async function getLatestTranscriptByAsset(
  db: Database,
  assetId: string,
): Promise<TranscriptEntity | null> {
  const [row] = await db
    .select()
    .from(transcripts)
    .where(eq(transcripts.sourceAssetId, assetId))
    .orderBy(desc(transcripts.createdAt));
  return row ?? null;
}

export async function getTranscriptById(
  db: Database,
  transcriptId: string,
): Promise<TranscriptEntity | null> {
  const [row] = await db.select().from(transcripts).where(eq(transcripts.id, transcriptId));
  return row ?? null;
}

export async function listSegmentsByTranscript(
  db: Database,
  transcriptId: string,
): Promise<TranscriptSegmentEntity[]> {
  return db
    .select()
    .from(transcriptSegments)
    .where(eq(transcriptSegments.transcriptId, transcriptId))
    .orderBy(asc(transcriptSegments.segmentOrder));
}
