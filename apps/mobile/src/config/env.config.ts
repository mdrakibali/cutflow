export function getApiOrigin(): string {
  const value = process.env.EXPO_PUBLIC_API_URL?.trim();

  if (value) {
    const url = new URL(value);

    if (
      (url.protocol === 'https:' || url.protocol === 'http:') &&
      url.username === '' &&
      url.password === '' &&
      url.pathname === '/' &&
      url.search === '' &&
      url.hash === ''
    ) {
      return url.origin;
    }
  }

  throw new Error('EXPO_PUBLIC_API_URL must be an HTTP(S) origin.');
}
