import { z } from '@hono/zod-openapi';

import { MAX_MULTIPART_PARTS, MAX_UPLOAD_FILE_BYTES } from './upload.constants';

export const uploadIdParamSchema = z.object({ uploadId: z.string().uuid() });
export const uploadProjectParamSchema = z.object({ projectId: z.string().uuid() });

export const createUploadSchema = z.object({
  originalFilename: z.string().trim().min(1).max(200).openapi({ example: 'clip-intro.mp4' }),
  mimeType: z
    .string()
    .trim()
    .refine((value) => value.startsWith('video/') || value.startsWith('image/'), {
      message: 'Only video and image MIME types are supported.',
    })
    .openapi({ example: 'video/mp4' }),
  fileSize: z.number().int().positive().max(MAX_UPLOAD_FILE_BYTES).openapi({ example: 10485760 }),
  durationMs: z.number().int().min(0).optional().openapi({ example: 12000 }),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
});

export const authorizePartsSchema = z.object({
  partNumbers: z
    .array(z.number().int().min(1).max(MAX_MULTIPART_PARTS))
    .min(1)
    .max(50)
    .openapi({ example: [1, 2, 3] }),
});

export const uploadedPartSchema = z.object({
  partNumber: z.number().int().min(1).max(MAX_MULTIPART_PARTS),
  etag: z.string().trim().min(1).max(200),
  sizeBytes: z.number().int().positive(),
});

export const completeUploadSchema = z.object({
  parts: z.array(uploadedPartSchema).max(MAX_MULTIPART_PARTS).optional(),
});

export type CreateUploadPayload = z.infer<typeof createUploadSchema>;
export type AuthorizePartsPayload = z.infer<typeof authorizePartsSchema>;
export type CompleteUploadPayload = z.infer<typeof completeUploadSchema>;
