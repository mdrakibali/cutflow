import type { Database } from '../../db';
import { ApiError } from '../../utils/apiError';
import type { UserProfile } from './user.interface';
import * as userRepo from './user.repository';
import type { UpdateProfilePayload } from './user.validation';

export async function getProfile(db: Database, userId: string): Promise<UserProfile> {
  const profile = await userRepo.getProfile(db, userId);
  if (!profile) throw ApiError.notFound('User profile not found.');
  return profile;
}

export async function updateProfile(
  db: Database,
  userId: string,
  payload: UpdateProfilePayload,
): Promise<UserProfile> {
  const updated = await userRepo.updateProfile(db, userId, payload);
  if (!updated) throw ApiError.notFound('User profile not found.');
  return updated;
}
