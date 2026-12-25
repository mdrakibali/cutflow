import { drizzle, type DrizzleD1Database } from 'drizzle-orm/d1';

import type { Bindings } from '../types';
import { ApiError } from '../utils/apiError';
import * as schema from './schema';

export type Database = DrizzleD1Database<typeof schema>;

export function getDatabase(env: Bindings | undefined): Database {
  if (!env?.DB) {
    throw ApiError.internalServer('Database binding (DB) is not configured.');
  }
  return drizzle(env.DB, { schema });
}
