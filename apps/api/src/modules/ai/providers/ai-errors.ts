export type AiErrorCode =
  | 'AI_BINDING_MISSING'
  | 'AI_TIMEOUT'
  | 'AI_RATE_LIMITED'
  | 'AI_UPSTREAM_ERROR'
  | 'AI_INVALID_JSON'
  | 'AI_EMPTY_OUTPUT'
  | 'AI_PAYLOAD_TOO_LARGE'
  | 'AUDIO_NOT_READY'
  | 'ANALYSIS_CANCELLED';

export interface AiProviderErrorOptions {
  code: AiErrorCode;
  message: string;
  modelId: string;
  retryable: boolean;
  cause?: unknown;
}

export class AiProviderError extends Error {
  public readonly code: AiErrorCode;
  public readonly modelId: string;
  public readonly retryable: boolean;

  constructor(options: AiProviderErrorOptions) {
    super(options.message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = 'AiProviderError';
    this.code = options.code;
    this.modelId = options.modelId;
    this.retryable = options.retryable;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function classifyAiError(error: unknown, modelId: string): AiProviderError {
  if (error instanceof AiProviderError) return error;

  const rawMessage = error instanceof Error ? error.message : 'Unknown AI provider failure';
  const normalized = rawMessage.toLowerCase();

  if (normalized.includes('timed out') || normalized.includes('timeout')) {
    return new AiProviderError({
      code: 'AI_TIMEOUT',
      message: `Model inference timed out (${modelId}).`,
      modelId,
      retryable: true,
      cause: error,
    });
  }
  if (
    normalized.includes('429') ||
    normalized.includes('rate limit') ||
    normalized.includes('too many requests')
  ) {
    return new AiProviderError({
      code: 'AI_RATE_LIMITED',
      message: `Model rate limit reached (${modelId}).`,
      modelId,
      retryable: true,
      cause: error,
    });
  }
  if (normalized.includes('payload') || normalized.includes('too large')) {
    return new AiProviderError({
      code: 'AI_PAYLOAD_TOO_LARGE',
      message: `Input payload exceeded model limit (${modelId}).`,
      modelId,
      retryable: false,
      cause: error,
    });
  }
  return new AiProviderError({
    code: 'AI_UPSTREAM_ERROR',
    message: `Workers AI inference failed (${modelId}).`,
    modelId,
    retryable: true,
    cause: error,
  });
}

export async function withTimeout<T>(
  operation: Promise<T>,
  timeoutMs: number,
  modelId: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(
        new AiProviderError({
          code: 'AI_TIMEOUT',
          message: `Inference timed out after ${timeoutMs}ms (${modelId}).`,
          modelId,
          retryable: true,
        }),
      );
    }, timeoutMs);
  });

  try {
    return await Promise.race([operation, timeoutPromise]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
