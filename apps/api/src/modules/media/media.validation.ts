import { isDeviceLocalUri } from '@cutflow/contracts';
import { z } from '@hono/zod-openapi';

import { ASSET_STATUSES } from '../../db/schema/enums';

export const mediaIdParamSchema = z.object({ id: z.string().uuid() });
export const mediaProjectParamSchema = z.object({ projectId: z.string().uuid() });

const remoteStorageRef = z
  .string()
  .nullable()
  .optional()
  .refine((val) => !val || !isDeviceLocalUri(val), {
    message: 'Device-local file URIs cannot be submitted to the backend.',
  });

export const createMediaSchema = z.object({
  originalFilename: z.string().min(1).max(200),
  mimeType: z
    .string()
    .refine((m) => m.startsWith('video/') || m.startsWith('image/'), 'Unsupported media MIME type'),
  fileSize: z.number().int().min(0),
  durationMs: z.number().int().min(0),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  storageRef: remoteStorageRef,
});

export const updateMediaSchema = z.object({
  originalFilename: z.string().min(1).max(200).optional(),
  storageRef: remoteStorageRef,
  status: z.enum(ASSET_STATUSES).optional(),
});

export type CreateMediaPayload = z.infer<typeof createMediaSchema>;
export type UpdateMediaPayload = z.infer<typeof updateMediaSchema>;
