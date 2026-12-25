import type { RouteConfig, RouteHandler } from '@hono/zod-openapi';
import type { Context, Env } from 'hono';

import { errorHandler } from '../middleware/errorHandler.middleware';
import type { AsyncHandler } from '../types';

export function catchAsync<R extends RouteConfig, E extends Env = Env>(
  fn: RouteHandler<R, E>,
): RouteHandler<R, E>;
export function catchAsync<E extends Env = Env>(fn: AsyncHandler<E>): AsyncHandler<E>;
export function catchAsync<R extends RouteConfig, E extends Env = Env>(
  fn: RouteHandler<R, E> | AsyncHandler<E>,
): RouteHandler<R, E> | AsyncHandler<E> {
  return (async (c: Parameters<RouteHandler<R, E>>[0]): Promise<Response> => {
    try {
      return await (fn as (ctx: typeof c) => Promise<Response>)(c);
    } catch (error) {
      return errorHandler(error as Error, c as unknown as Context);
    }
  }) as unknown as RouteHandler<R, E>;
}
