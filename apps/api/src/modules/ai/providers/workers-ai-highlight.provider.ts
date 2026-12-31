import { z } from '@hono/zod-openapi';

import {
  DEFAULT_HIGHLIGHT_MODEL,
  FALLBACK_HIGHLIGHT_MODEL,
  HIGHLIGHT_TIMEOUT_MS,
  SECONDARY_FALLBACK_HIGHLIGHT_MODEL,
} from '../ai.constants';
import { isSafeOutputText } from '../ai.utils';
import { AiProviderError, classifyAiError, withTimeout } from './ai-errors';
import type { HighlightProvider, RawHighlightCandidate } from './ai-provider.interface';

const scoreSchema = z.number().finite().min(0).max(100);

export const rawHighlightResponseSchema = z.object({
  clips: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(140),
        startMs: z.number().int().min(0),
        endMs: z.number().int().positive(),
        summary: z.string().trim().min(1).max(500),
        reason: z.string().trim().min(1).max(300),
        topic: z.string().trim().min(1).max(60).default('General'),
        scores: z.object({
          hook: scoreSchema,
          clarity: scoreSchema,
          context: scoreSchema,
          engagement: scoreSchema,
        }),
      }),
    )
    .max(25),
});

interface UsageInfo {
  prompt_tokens?: number;
  completion_tokens?: number;
}

function isChatCompletionModel(modelId: string): boolean {
  return modelId.includes('gemma-4');
}

function extractTextFromResponse(raw: unknown): {
  text: string;
  inputTokens?: number;
  outputTokens?: number;
} {
  if (typeof raw === 'string') return { text: raw };
  if (!raw || typeof raw !== 'object') return { text: '' };

  const obj = raw as {
    response?: unknown;
    choices?: Array<{ message?: { content?: unknown } }>;
    usage?: UsageInfo;
  };
  const inputTokens =
    typeof obj.usage?.prompt_tokens === 'number' ? obj.usage.prompt_tokens : undefined;
  const outputTokens =
    typeof obj.usage?.completion_tokens === 'number' ? obj.usage.completion_tokens : undefined;

  if (typeof obj.response === 'string') {
    return { text: obj.response, inputTokens, outputTokens };
  }

  const content = obj.choices?.[0]?.message?.content;
  if (typeof content === 'string') {
    return { text: content, inputTokens, outputTokens };
  }
  if (Array.isArray(content)) {
    const joined = content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object' && 'text' in part && typeof part.text === 'string') {
          return part.text;
        }
        return '';
      })
      .join('')
      .trim();
    return { text: joined, inputTokens, outputTokens };
  }

  return { text: '', inputTokens, outputTokens };
}

export function extractJsonObjectText(rawText: string): string {
  const trimmed = rawText.trim();
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  const candidate = fenced?.[1]?.trim() ?? trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return candidate;
  return candidate.slice(start, end + 1);
}

function parseCandidates(rawText: string, modelId: string): RawHighlightCandidate[] {
  const jsonText = extractJsonObjectText(rawText);
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(jsonText);
  } catch (error) {
    throw new AiProviderError({
      code: 'AI_INVALID_JSON',
      message: `Highlight model returned invalid JSON (${modelId}).`,
      modelId,
      retryable: true,
      cause: error,
    });
  }

  const validated = rawHighlightResponseSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AiProviderError({
      code: 'AI_INVALID_JSON',
      message: `Highlight model JSON failed schema validation (${modelId}).`,
      modelId,
      retryable: true,
    });
  }

  return validated.data.clips.filter(
    (clip) =>
      clip.endMs > clip.startMs &&
      isSafeOutputText(clip.title) &&
      isSafeOutputText(clip.summary) &&
      isSafeOutputText(clip.reason),
  );
}

function buildModelInput(modelId: string, systemPrompt: string, userPrompt: string) {
  const base = {
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.2,
    max_tokens: 2048,
  };

  if (isChatCompletionModel(modelId)) {
    return {
      ...base,
      chat_template_kwargs: { enable_thinking: false },
      response_format: { type: 'json_object' },
    };
  }

  return {
    ...base,
    response_format: { type: 'json_object' },
  };
}

export interface WorkersAiHighlightOptions {
  primaryModelId?: string;
  fallbackModelId?: string;
  secondaryFallbackModelId?: string;
  timeoutMs?: number;
}

export function createWorkersAiHighlightProvider(
  ai: Ai,
  options: WorkersAiHighlightOptions = {},
): HighlightProvider {
  const primaryModelId = options.primaryModelId ?? DEFAULT_HIGHLIGHT_MODEL;
  const fallbackModelId = options.fallbackModelId ?? FALLBACK_HIGHLIGHT_MODEL;
  const secondaryModelId = options.secondaryFallbackModelId ?? SECONDARY_FALLBACK_HIGHLIGHT_MODEL;
  const timeoutMs = options.timeoutMs ?? HIGHLIGHT_TIMEOUT_MS;

  const modelChain = [primaryModelId, fallbackModelId, secondaryModelId].filter(
    (id, index, list) => id.trim().length > 0 && list.indexOf(id) === index,
  );

  return {
    modelId: primaryModelId,
    async analyze(input) {
      let lastError: AiProviderError | undefined;

      for (let i = 0; i < modelChain.length; i++) {
        const currentModel = modelChain[i];
        if (!currentModel) continue;

        try {
          const payload = buildModelInput(currentModel, input.systemPrompt, input.userPrompt);
          const rawOutput = await withTimeout(
            ai.run(currentModel as Parameters<Ai['run']>[0], payload),
            timeoutMs,
            currentModel,
          );
          const extracted = extractTextFromResponse(rawOutput);
          if (!extracted.text.trim()) {
            throw new AiProviderError({
              code: 'AI_EMPTY_OUTPUT',
              message: `Highlight model returned empty output (${currentModel}).`,
              modelId: currentModel,
              retryable: true,
            });
          }

          const candidates = parseCandidates(extracted.text, currentModel);
          return {
            candidates,
            inputTokens: extracted.inputTokens,
            outputTokens: extracted.outputTokens,
            usedModelId: currentModel,
            fallbackUsed: i > 0,
          };
        } catch (error) {
          const classified = classifyAiError(error, currentModel);
          lastError = classified;
          if (!classified.retryable) throw classified;
        }
      }

      throw (
        lastError ??
        new AiProviderError({
          code: 'AI_UPSTREAM_ERROR',
          message: 'All configured highlight models failed.',
          modelId: primaryModelId,
          retryable: true,
        })
      );
    },
  };
}
