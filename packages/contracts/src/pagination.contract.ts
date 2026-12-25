export type PaginationQuery = {
  limit: number;
  offset: number;
};

export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  limit: number;
  offset: number;
};

export function parsePaginationQuery(
  rawLimit: string | undefined,
  rawOffset: string | undefined,
): PaginationQuery {
  const parsedLimit = rawLimit ? Number.parseInt(rawLimit, 10) : 20;
  const parsedOffset = rawOffset ? Number.parseInt(rawOffset, 10) : 0;
  const limit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 100) : 20;
  const offset = Number.isFinite(parsedOffset) ? Math.max(parsedOffset, 0) : 0;
  return { limit, offset };
}
