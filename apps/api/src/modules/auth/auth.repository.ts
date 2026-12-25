import { and, eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { account, session, user, verification } from '../../db/schema';
import type { AuthUser } from '../../types';
import { ApiError } from '../../utils/apiError';
import type {
  StoredCredentialRecord,
  StoredSessionWithUser,
  StoredVerificationRecord,
} from './auth.interface';

const CREDENTIAL_PROVIDER = 'credential';

export async function findUserByEmail(db: Database, email: string): Promise<AuthUser | null> {
  const [row] = await db
    .select({ id: user.id, name: user.name, email: user.email, image: user.image })
    .from(user)
    .where(eq(user.email, email));
  return row ?? null;
}

export async function findCredentialByEmail(
  db: Database,
  email: string,
): Promise<StoredCredentialRecord | null> {
  const [row] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      passwordHash: account.password,
    })
    .from(user)
    .innerJoin(
      account,
      and(eq(account.userId, user.id), eq(account.providerId, CREDENTIAL_PROVIDER)),
    )
    .where(eq(user.email, email));
  if (!row) return null;
  return {
    user: { id: row.id, name: row.name, email: row.email, image: row.image },
    passwordHash: row.passwordHash,
  };
}

export async function createCredentialUser(
  db: Database,
  name: string,
  email: string,
  passwordHash: string,
): Promise<AuthUser> {
  const now = new Date();
  const userId = crypto.randomUUID();
  const [created] = await db
    .insert(user)
    .values({
      id: userId,
      name,
      email,
      emailVerified: false,
      image: null,
      createdAt: now,
      updatedAt: now,
    })
    .returning({ id: user.id, name: user.name, email: user.email, image: user.image });
  if (!created) throw ApiError.internalServer('Failed to create user.');

  await db.insert(account).values({
    id: crypto.randomUUID(),
    accountId: userId,
    providerId: CREDENTIAL_PROVIDER,
    userId,
    password: passwordHash,
    createdAt: now,
    updatedAt: now,
  });

  return created;
}

export async function createSession(
  db: Database,
  userId: string,
  tokenHash: string,
  expiresAt: Date,
): Promise<void> {
  const now = new Date();
  await db.insert(session).values({
    id: crypto.randomUUID(),
    userId,
    token: tokenHash,
    expiresAt,
    createdAt: now,
    updatedAt: now,
  });
}

export async function findSessionByTokenHash(
  db: Database,
  tokenHash: string,
): Promise<StoredSessionWithUser | null> {
  const [row] = await db
    .select({
      sessionId: session.id,
      expiresAt: session.expiresAt,
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
    })
    .from(session)
    .innerJoin(user, eq(session.userId, user.id))
    .where(eq(session.token, tokenHash));
  if (!row) return null;
  return {
    sessionId: row.sessionId,
    expiresAt: row.expiresAt,
    user: { id: row.id, name: row.name, email: row.email, image: row.image },
  };
}

export async function deleteSessionByTokenHash(db: Database, tokenHash: string): Promise<void> {
  await db.delete(session).where(eq(session.token, tokenHash));
}

export async function deleteSessionsByUserId(db: Database, userId: string): Promise<void> {
  await db.delete(session).where(eq(session.userId, userId));
}

export async function createPasswordResetRecord(
  db: Database,
  email: string,
  tokenHash: string,
  expiresAt: Date,
): Promise<void> {
  const now = new Date();
  await db.insert(verification).values({
    id: crypto.randomUUID(),
    identifier: `reset-password:${tokenHash}`,
    value: email,
    expiresAt,
    createdAt: now,
    updatedAt: now,
  });
}

export async function findVerificationByIdentifier(
  db: Database,
  identifier: string,
): Promise<StoredVerificationRecord | null> {
  const [row] = await db
    .select({
      id: verification.id,
      identifier: verification.identifier,
      value: verification.value,
      expiresAt: verification.expiresAt,
    })
    .from(verification)
    .where(eq(verification.identifier, identifier));
  return row ?? null;
}

export async function deleteVerificationById(db: Database, id: string): Promise<void> {
  await db.delete(verification).where(eq(verification.id, id));
}

export async function updateCredentialPassword(
  db: Database,
  userId: string,
  passwordHash: string,
): Promise<void> {
  await db
    .update(account)
    .set({ password: passwordHash, updatedAt: new Date() })
    .where(and(eq(account.userId, userId), eq(account.providerId, CREDENTIAL_PROVIDER)));
}
