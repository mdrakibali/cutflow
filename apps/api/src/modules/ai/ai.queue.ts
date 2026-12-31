import { z } from '@hono/zod-openapi';

import { getDatabase } from '../../db';
import { JOB_TYPES } from '../../db/schema/enums';
import type { Bindings } from '../../types';
import { QUEUE_RETRY_BASE_SECONDS } from './ai.constants';
import { runAiAnalysisPipeline, type PipelineDependencies } from './ai.pipeline';
import { classifyAiError } from './providers/ai-errors';

export const aiAnalysisQueueMessageSchema = z.object({
  kind: z.literal('ai_analysis'),
  analysisId: z.string().uuid(),
  ownerId: z.string().min(1),
  projectId: z.string().uuid(),
  audioObjectKey: z.string().min(1).max(300).optional(),
});

export const processingJobQueueMessageSchema = z.object({
  kind: z.literal('processing_job'),
  jobId: z.string().uuid(),
  ownerId: z.string().min(1),
  projectId: z.string().uuid(),
  jobType: z.enum(JOB_TYPES),
});

export const queueMessageSchema = z.discriminatedUnion('kind', [
  aiAnalysisQueueMessageSchema,
  processingJobQueueMessageSchema,
]);

export type QueueMessage = z.infer<typeof queueMessageSchema>;

export async function enqueueAnalysisMessage(
  queue: Queue | undefined,
  payload: {
    analysisId: string;
    ownerId: string;
    projectId: string;
    audioObjectKey?: string;
  },
): Promise<boolean> {
  if (!queue) return false;
  await queue.send({
    kind: 'ai_analysis',
    analysisId: payload.analysisId,
    ownerId: payload.ownerId,
    projectId: payload.projectId,
    ...(payload.audioObjectKey ? { audioObjectKey: payload.audioObjectKey } : {}),
  });
  return true;
}

function logQueueEvent(event: string, data: Record<string, unknown>): void {
  console.log(JSON.stringify({ event, ...data }));
}

function computeRetryDelaySeconds(attempts: number): number {
  return Math.min(300, QUEUE_RETRY_BASE_SECONDS * 2 ** Math.max(0, attempts - 1));
}

export async function handleProcessingQueueBatch(
  batch: MessageBatch<unknown>,
  env: Bindings,
  deps?: PipelineDependencies,
): Promise<void> {
  const db = getDatabase(env);

  for (const message of batch.messages) {
    const startedAt = Date.now();
    const parsed = queueMessageSchema.safeParse(message.body);
    if (!parsed.success) {
      logQueueEvent('queue.message.invalid', {
        messageId: message.id,
        attempts: message.attempts,
      });
      message.ack();
      continue;
    }

    const payload = parsed.data;
    if (payload.kind === 'processing_job') {
      logQueueEvent('queue.processing_job.deferred', {
        messageId: message.id,
        jobId: payload.jobId,
        jobType: payload.jobType,
      });
      message.ack();
      continue;
    }

    try {
      const result = await runAiAnalysisPipeline(db, env, payload.analysisId, {
        deps,
        audioObjectKey: payload.audioObjectKey,
      });
      logQueueEvent('queue.ai_analysis.handled', {
        messageId: message.id,
        analysisId: payload.analysisId,
        status: result.status,
        usedModelId: result.usedModelId ?? null,
        fallbackUsed: result.fallbackUsed ?? false,
        durationMs: Date.now() - startedAt,
      });
      message.ack();
    } catch (error) {
      const classified = classifyAiError(error, env.AI_HIGHLIGHT_MODEL ?? 'unknown');
      const delaySeconds = computeRetryDelaySeconds(message.attempts);
      logQueueEvent('queue.ai_analysis.retry', {
        messageId: message.id,
        analysisId: payload.analysisId,
        attempts: message.attempts,
        errorCode: classified.code,
        retryable: classified.retryable,
        delaySeconds,
        durationMs: Date.now() - startedAt,
      });
      if (classified.retryable) {
        message.retry({ delaySeconds });
      } else {
        message.ack();
      }
    }
  }
}
