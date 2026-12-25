import { getDatabase, type Database } from '../../db';
import type { AuthUser, Bindings } from '../../types';
import { ApiError } from '../../utils/apiError';
import type { AuthSessionResponse, ForgotPasswordResult } from './auth.interface';
import * as authRepo from './auth.repository';
import {
  createRandomToken,
  extractBearerToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from './auth.utils';
import type {
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
} from './auth.validation';

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;
const RESET_TTL_MS = 1000 * 60 * 15;

export function getMe(user: AuthUser | undefined): AuthUser {
  if (!user) throw ApiError.unauthorized('Authentication is required.');
  return user;
}

export async function register(
  db: Database,
  payload: RegisterPayload,
): Promise<AuthSessionResponse> {
  const email = payload.email.trim().toLowerCase();
  const existing = await authRepo.findUserByEmail(db, email);
  if (existing) throw ApiError.conflict('An account with this email already exists.');

  const passwordHash = await hashPassword(payload.password);
  const createdUser = await authRepo.createCredentialUser(
    db,
    payload.name.trim(),
    email,
    passwordHash,
  );

  const rawToken = createRandomToken(32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await authRepo.createSession(db, createdUser.id, await hashToken(rawToken), expiresAt);

  return { user: createdUser, token: rawToken, expiresAt: expiresAt.toISOString() };
}

export async function login(db: Database, payload: LoginPayload): Promise<AuthSessionResponse> {
  const email = payload.email.trim().toLowerCase();
  const credential = await authRepo.findCredentialByEmail(db, email);
  if (!credential || !credential.passwordHash) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  const valid = await verifyPassword(payload.password, credential.passwordHash);
  if (!valid) throw ApiError.unauthorized('Invalid email or password.');

  const rawToken = createRandomToken(32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await authRepo.createSession(db, credential.user.id, await hashToken(rawToken), expiresAt);

  return { user: credential.user, token: rawToken, expiresAt: expiresAt.toISOString() };
}

export async function logout(db: Database, rawToken: string | null): Promise<void> {
  if (!rawToken) return;
  await authRepo.deleteSessionByTokenHash(db, await hashToken(rawToken));
}

export async function forgotPassword(
  db: Database,
  payload: ForgotPasswordPayload,
  appEnv?: string,
): Promise<ForgotPasswordResult> {
  const email = payload.email.trim().toLowerCase();
  const found = await authRepo.findUserByEmail(db, email);
  if (!found) {
    return { requested: true };
  }

  const rawToken = createRandomToken(24);
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);
  await authRepo.createPasswordResetRecord(db, email, await hashToken(rawToken), expiresAt);

  if (appEnv === 'development') {
    return { requested: true, resetToken: rawToken };
  }
  return { requested: true };
}

export async function resetPassword(db: Database, payload: ResetPasswordPayload): Promise<void> {
  const identifier = `reset-password:${await hashToken(payload.token)}`;
  const record = await authRepo.findVerificationByIdentifier(db, identifier);
  if (!record || record.expiresAt.getTime() < Date.now()) {
    throw ApiError.badRequest('Invalid or expired reset token.');
  }

  const found = await authRepo.findUserByEmail(db, record.value);
  if (!found) {
    await authRepo.deleteVerificationById(db, record.id);
    throw ApiError.badRequest('Invalid or expired reset token.');
  }

  const passwordHash = await hashPassword(payload.newPassword);
  await authRepo.updateCredentialPassword(db, found.id, passwordHash);
  await authRepo.deleteVerificationById(db, record.id);
  await authRepo.deleteSessionsByUserId(db, found.id);
}

export async function resolveD1Session(request: Request, env: Bindings): Promise<AuthUser | null> {
  if (!env.DB) return null;
  const rawToken = extractBearerToken(request);
  if (!rawToken) return null;
  const db = getDatabase(env);
  const record = await authRepo.findSessionByTokenHash(db, await hashToken(rawToken));
  if (!record || record.expiresAt.getTime() < Date.now()) {
    return null;
  }
  return record.user;
}
