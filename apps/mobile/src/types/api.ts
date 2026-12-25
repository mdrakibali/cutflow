export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { kind: 'configuration' | 'network' | 'invalid-response' } }
  | { ok: false; error: { kind: 'http'; status: number; requestId: string | null } };
