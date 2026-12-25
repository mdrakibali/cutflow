import type { AuthUser } from '../../types';
import { ApiError } from '../../utils/apiError';

export function getMe(user: AuthUser | undefined): AuthUser {
  if (!user) throw ApiError.unauthorized('Authentication is required.');
  return user;
}
