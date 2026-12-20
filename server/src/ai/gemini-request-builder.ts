import type { Content, GenerateContentConfig, Part } from '@google/genai';
import { AppError } from '../errors/app-error.js';
import { classifyError } from '../errors/error-classifier.js';
import type { AiChatRequest, AiContentPart, AiTurn } from './ai-provider.js';

export const THINKING_MODEL_ID = 'models/gemini-3-flash-preview';
export const THINKING_SUMMARY_MODELS = new Set<string>([THINKING_MODEL_ID]);
export const MIN_THINKING_OUTPUT_TOKENS = 256;

function mapPart(part: AiContentPart): Part {
  if (part.type === 'text') {
    return { text: part.text };
  }
  return { inlineData: { mimeType: part.mimeType, data: part.data } };
}

export function mapTurnsToContents(turns: readonly AiTurn[]): Content[] {
  return turns.map((turn) => ({
    role: turn.role,
    parts: turn.parts.map(mapPart),
  }));
}

export function buildGenerateStreamConfig(
  request: AiChatRequest,
  modelId: string,
  abortSignal: AbortSignal,
): GenerateContentConfig {
  const hasThinkingBudget =
    request.maxOutputTokens === undefined || request.maxOutputTokens >= MIN_THINKING_OUTPUT_TOKENS;
  const includeThoughts = THINKING_SUMMARY_MODELS.has(modelId) && hasThinkingBudget;

  return {
    abortSignal,
    ...(request.systemInstruction ? { systemInstruction: request.systemInstruction } : {}),
    ...(request.maxOutputTokens !== undefined ? { maxOutputTokens: request.maxOutputTokens } : {}),
    ...(includeThoughts ? { thinkingConfig: { includeThoughts: true } } : {}),
  };
}

export function combineAbortSignals(timeoutMs: number, callerSignal?: AbortSignal): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  return callerSignal ? AbortSignal.any([callerSignal, timeoutSignal]) : timeoutSignal;
}

export function sanitizeGeneratedTitle(raw: string): string {
  const cleaned = raw
    .replace(/[`*_#"'<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) {
    return 'New chat';
  }
  const words = cleaned.split(' ').slice(0, 6).join(' ');
  return words.slice(0, 120).trim() || 'New chat';
}

export function toClassifiedAppError(err: unknown): AppError {
  if (err instanceof AppError) {
    return err;
  }
  const classified = classifyError(err);
  const { code, message, retryable } = classified.payload.error;
  return new AppError(classified.httpStatus, code, message, retryable);
}
