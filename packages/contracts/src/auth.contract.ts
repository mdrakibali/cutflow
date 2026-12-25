export const AUTH_ME_ROUTE = '/auth/me';
export const AUTH_ME_PATH = '/api/v1/auth/me';

export type AuthUserDto = {
  id: string;
  name: string;
  email: string;
  imageUrl: string | null;
};

export type AuthMeResponse = {
  user: AuthUserDto;
};

export function isAuthUserDto(value: unknown): value is AuthUserDto {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'string' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'email' in value &&
    typeof value.email === 'string' &&
    'imageUrl' in value &&
    (value.imageUrl === null || typeof value.imageUrl === 'string')
  );
}

export function isAuthMeResponse(value: unknown): value is AuthMeResponse {
  return (
    typeof value === 'object' && value !== null && 'user' in value && isAuthUserDto(value.user)
  );
}
