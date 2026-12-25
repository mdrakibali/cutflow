import { eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { user } from '../../db/schema';
import type { UserProfile } from './user.interface';
import type { UpdateProfilePayload } from './user.validation';

export async function getProfile(db: Database, userId: string): Promise<UserProfile | null> {
  const [row] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })
    .from(user)
    .where(eq(user.id, userId));
  return row ?? null;
}

export async function updateProfile(
  db: Database,
  userId: string,
  payload: UpdateProfilePayload,
): Promise<UserProfile | null> {
  const [updated] = await db
    .update(user)
    .set({
      name: payload.name.trim(),
      ...(payload.image !== undefined ? { image: payload.image } : {}),
      updatedAt: new Date(),
    })
    .where(eq(user.id, userId))
    .returning({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  return updated ?? null;
}
