import type { AuthUser } from '../../types';

export interface AuthSessionResponse {
  user: AuthUser;
  token: string;
  expiresAt: string;
}

export interface ForgotPasswordResult {
  requested: true;
  resetToken?: string;
}

export interface StoredSessionWithUser {
  sessionId: string;
  expiresAt: Date;
  user: AuthUser;
}

export interface StoredCredentialRecord {
  user: AuthUser;
  passwordHash: string | null;
}

export interface StoredVerificationRecord {
  id: string;
  identifier: string;
  value: string;
  expiresAt: Date;
}
