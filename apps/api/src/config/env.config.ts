import type { WorkerBindings } from '../types/env.type';

export function isDevelopment(bindings: WorkerBindings): boolean {
  return bindings.APP_ENV === 'development';
}

export function isAllowedDevOrigin(bindings: WorkerBindings, origin: string): boolean {
  if (!origin) {
    return false;
  }

  const configuredOrigins =
    bindings.DEV_CORS_ORIGINS ?? 'http://localhost:8081,http://127.0.0.1:8081';
  return configuredOrigins
    .split(',')
    .some((configuredOrigin) => configuredOrigin.trim() === origin);
}
