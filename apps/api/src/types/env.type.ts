import type { AuthUserDto } from '@cutflow/contracts';

export type WorkerBindings = {
  APP_ENV?: string;
  DEV_CORS_ORIGINS?: string;
  DATABASE_URL?: string;
  BETTER_AUTH_SECRET?: string;
  BETTER_AUTH_URL?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
};

export type ApiEnv = {
  Bindings: WorkerBindings;
  Variables: {
    requestId: string;
    authUser?: AuthUserDto;
  };
};
