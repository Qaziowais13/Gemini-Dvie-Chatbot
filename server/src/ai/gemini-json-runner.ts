import type { GoogleGenAI, Schema } from '@google/genai';
import type { AiJsonRequest } from './ai-provider.js';
import { extractVisibleChunk } from './chunk-filter.js';
import {
  combineAbortSignals,
  MIN_THINKING_OUTPUT_TOKENS,
  THINKING_SUMMARY_MODELS,
  toClassifiedAppError,
} from './gemini-request-builder.js';
import { assertAllowedModel } from './model-registry.js';

const DEFAULT_JSON_MAX_TOKENS = 2048;

export async function runGeminiStructuredJson(
  client: GoogleGenAI,
  timeoutMs: number,
  request: AiJsonRequest,
  signal?: AbortSignal,
): Promise<string> {
  const model = assertAllowedModel(request.modelId);
  const abortSignal = combineAbortSignals(timeoutMs, signal);
  const requestedTokens = request.maxOutputTokens ?? DEFAULT_JSON_MAX_TOKENS;
  const maxOutputTokens =
    THINKING_SUMMARY_MODELS.has(model) && requestedTokens < MIN_THINKING_OUTPUT_TOKENS
      ? MIN_THINKING_OUTPUT_TOKENS
      : requestedTokens;

  try {
    const response = await client.models.generateContent({
      model,
      contents: request.prompt,
      config: {
        abortSignal,
        systemInstruction: request.systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: request.responseSchema as Schema,
        maxOutputTokens,
      },
    });
    const filtered = extractVisibleChunk(response);
    return filtered.text.trim();
  } catch (err) {
    throw toClassifiedAppError(err);
  }
}
