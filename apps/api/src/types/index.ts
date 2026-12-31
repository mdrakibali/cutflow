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
  R2_ACCOUNT_ID?: string;
  R2_BUCKET_NAME?: string;
  R2_ACCESS_KEY_ID?: string;
  R2_SECRET_ACCESS_KEY?: string;
  AI_TRANSCRIPTION_MODEL?: string;
  AI_HIGHLIGHT_MODEL?: string;
  AI_FALLBACK_HIGHLIGHT_MODEL?: string;
  AI_SECONDARY_FALLBACK_MODEL?: string;
  PROCESSOR_CALLBACK_SECRET?: string;
  DB?: D1Database;
  KV_CACHE?: KVNamespace;
  R2_BUCKET?: R2Bucket;
  AI?: Ai;
  PROCESSING_QUEUE?: Queue;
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
