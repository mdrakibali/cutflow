import type { Context, Env } from 'hono';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
}

export interface Bindings {
  APP_ENV?: string;
  DEV_CORS_ORIGINS?: string;
  BETTER_AUTH_SECRET?: string;
  BETTER_AUTH_URL?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  DB?: D1Database;
  KV_CACHE?: KVNamespace;
}

export interface Variables {
  requestId: string;
  user?: AuthUser;
}

export interface AppContext extends Env {
  Bindings: Bindings;
  Variables: Variables;
}

export type SessionResolver = (request: Request, env: Bindings) => Promise<AuthUser | null>;

export interface PaginationOptions {
  page?: string | number;
  limit?: string | number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponseOptions<T> {
  statusCode?: number;
  message: string;
  data?: T;
  meta?: PaginationMeta;
}

export type AsyncHandler<E extends Env = AppContext> = (c: Context<E>) => Promise<Response>;
