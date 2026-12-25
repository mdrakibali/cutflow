import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './auth.controller';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from './auth.validation';

export const registerRoute = createRoute({
  method: 'post',
  path: '/register',
  tags: ['Authentication'],
  summary: 'Create account with email and password',
  request: {
    body: { content: { 'application/json': { schema: registerSchema } }, required: true },
  },
  responses: {
    201: { description: 'Account created successfully' },
    400: createErrorResponseSchema('Validation failed', 400),
    409: createErrorResponseSchema('Email already registered', 409),
  },
});

export const loginRoute = createRoute({
  method: 'post',
  path: '/login',
  tags: ['Authentication'],
  summary: 'Log in with email and password',
  request: {
    body: { content: { 'application/json': { schema: loginSchema } }, required: true },
  },
  responses: {
    200: { description: 'Logged in successfully' },
    400: createErrorResponseSchema('Validation failed', 400),
    401: createErrorResponseSchema('Invalid credentials', 401),
  },
});

export const logoutRoute = createRoute({
  method: 'post',
  path: '/logout',
  tags: ['Authentication'],
  summary: 'Revoke current session',
  security: [{ bearerAuth: [] }],
  responses: {
    200: { description: 'Logged out successfully' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const forgotPasswordRoute = createRoute({
  method: 'post',
  path: '/forgot-password',
  tags: ['Authentication'],
  summary: 'Request password reset token',
  request: {
    body: { content: { 'application/json': { schema: forgotPasswordSchema } }, required: true },
  },
  responses: {
    200: { description: 'Password reset requested' },
    400: createErrorResponseSchema('Validation failed', 400),
  },
});

export const resetPasswordRoute = createRoute({
  method: 'post',
  path: '/reset-password',
  tags: ['Authentication'],
  summary: 'Reset password using reset token',
  request: {
    body: { content: { 'application/json': { schema: resetPasswordSchema } }, required: true },
  },
  responses: {
    200: { description: 'Password updated successfully' },
    400: createErrorResponseSchema('Invalid or expired token', 400),
  },
});

export const getMeRoute = createRoute({
  method: 'get',
  path: '/me',
  tags: ['Authentication'],
  summary: 'Get authenticated user',
  security: [{ bearerAuth: [] }],
  responses: {
    200: { description: 'Authenticated user retrieved successfully' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export function createAuthRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  const auth = createAuthMiddleware(resolveSession);

  router.openapi(registerRoute, controller.register);
  router.openapi(loginRoute, controller.login);
  router.openapi(forgotPasswordRoute, controller.forgotPassword);
  router.openapi(resetPasswordRoute, controller.resetPassword);

  router.use('/me', auth);
  router.use('/logout', auth);
  router.openapi(getMeRoute, controller.getMe);
  router.openapi(logoutRoute, controller.logout);

  return router;
}
