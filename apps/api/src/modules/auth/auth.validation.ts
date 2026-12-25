import { z } from '@hono/zod-openapi';

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80).openapi({ example: 'Rakib Ali' }),
  email: z
    .string()
    .trim()
    .email('Valid email is required')
    .max(200)
    .openapi({ example: 'user@example.com' }),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .openapi({ example: 'StrongPass123!' }),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Valid email is required')
    .max(200)
    .openapi({ example: 'user@example.com' }),
  password: z
    .string()
    .min(1, 'Password is required')
    .max(128)
    .openapi({ example: 'StrongPass123!' }),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Valid email is required')
    .max(200)
    .openapi({ example: 'user@example.com' }),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, 'Reset token is required').max(200),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .openapi({ example: 'NewStrongPass123!' }),
});

export type RegisterPayload = z.infer<typeof registerSchema>;
export type LoginPayload = z.infer<typeof loginSchema>;
export type ForgotPasswordPayload = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordPayload = z.infer<typeof resetPasswordSchema>;
