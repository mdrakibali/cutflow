import { createApp } from './app';
import { handleProcessingQueueBatch } from './modules/ai/ai.queue';
import { resolveD1Session } from './modules/auth/auth.service';
import type { Bindings } from './types';

const app = createApp(resolveD1Session);

const worker = {
  fetch: (request: Request, env: Bindings, ctx?: ExecutionContext) => app.fetch(request, env, ctx),
  queue: (batch: MessageBatch<unknown>, env: Bindings) => handleProcessingQueueBatch(batch, env),
} satisfies ExportedHandler<Bindings>;

export default worker;
