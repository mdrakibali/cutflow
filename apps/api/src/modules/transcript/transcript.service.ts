import type { Database } from '../../db';
import { ApiError } from '../../utils/apiError';
import * as mediaService from '../media/media.service';
import type { TranscriptEntity, TranscriptSegmentEntity } from './transcript.interface';
import * as transcriptRepo from './transcript.repository';

export async function getTranscriptByAsset(
  db: Database,
  ownerId: string,
  assetId: string,
): Promise<TranscriptEntity | null> {
  await mediaService.getMediaById(db, ownerId, assetId);
  return transcriptRepo.getLatestTranscriptByAsset(db, assetId);
}

export async function getSegmentsByTranscript(
  db: Database,
  ownerId: string,
  transcriptId: string,
): Promise<TranscriptSegmentEntity[]> {
  const transcript = await transcriptRepo.getTranscriptById(db, transcriptId);
  if (!transcript) throw ApiError.notFound('Transcript not found.');
  if (transcript.ownerId !== ownerId) throw ApiError.forbidden('Access denied.');
  return transcriptRepo.listSegmentsByTranscript(db, transcriptId);
}
