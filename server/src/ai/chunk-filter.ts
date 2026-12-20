import { AppError } from '../errors/app-error.js';

export interface RawPart {
  readonly text?: string;
  readonly thought?: boolean;
}

export interface RawCandidate {
  readonly finishReason?: string;
  readonly content?: {
    readonly parts?: readonly RawPart[];
  };
}

export interface RawUsageMetadata {
  readonly promptTokenCount?: number;
  readonly candidatesTokenCount?: number;
  readonly totalTokenCount?: number;
}

export interface RawChunkResponse {
  readonly candidates?: readonly RawCandidate[];
  readonly usageMetadata?: RawUsageMetadata;
}

export interface FilteredChunk {
  readonly text: string;
  readonly tokenCount?: number;
  readonly promptTokens?: number;
  readonly outputTokens?: number;
}

const SAFETY_FINISH_REASONS = new Set([
  'SAFETY',
  'RECITATION',
  'BLOCKLIST',
  'PROHIBITED_CONTENT',
  'SPII',
]);

export function extractVisibleChunk(response: RawChunkResponse | null | undefined): FilteredChunk {
  const candidate = response?.candidates?.[0];
  const finishReason = candidate?.finishReason?.toUpperCase();
  if (finishReason !== undefined && SAFETY_FINISH_REASONS.has(finishReason)) {
    throw new AppError(422, 'SAFETY_BLOCKED', 'Response was blocked by safety filters.', false);
  }

  const parts = candidate?.content?.parts ?? [];
  let text = '';
  for (const part of parts) {
    if (part.thought !== true && typeof part.text === 'string') {
      text += part.text;
    }
  }

  const usage = response?.usageMetadata;
  return {
    text,
    ...(typeof usage?.totalTokenCount === 'number' ? { tokenCount: usage.totalTokenCount } : {}),
    ...(typeof usage?.promptTokenCount === 'number'
      ? { promptTokens: usage.promptTokenCount }
      : {}),
    ...(typeof usage?.candidatesTokenCount === 'number'
      ? { outputTokens: usage.candidatesTokenCount }
      : {}),
  };
}
