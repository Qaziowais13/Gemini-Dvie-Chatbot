import { GoogleGenAI } from '@google/genai';
import type { ModelInfo } from '@gemini-clone/shared';
import type { AiChatRequest, AiJsonRequest, AiStreamChunk, IAiProvider } from './ai-provider.js';
import { extractVisibleChunk } from './chunk-filter.js';
import { runGeminiStructuredJson } from './gemini-json-runner.js';
import {
  buildGenerateStreamConfig,
  combineAbortSignals,
  mapTurnsToContents,
  sanitizeGeneratedTitle,
  toClassifiedAppError,
} from './gemini-request-builder.js';
import { assertAllowedModel, DEFAULT_MODEL_ID, listVerifiedModels } from './model-registry.js';

export interface GeminiProviderOptions {
  readonly apiKey: string;
  readonly timeoutMs?: number;
}

const TITLE_SYSTEM_PROMPT =
  'Generate a concise chat title of 6 words or fewer. Return plain text only without quotes.';

export class GeminiProvider implements IAiProvider {
  private readonly client: GoogleGenAI;
  private readonly timeoutMs: number;

  public constructor({ apiKey, timeoutMs = 30000 }: GeminiProviderOptions) {
    this.client = new GoogleGenAI({ apiKey });
    this.timeoutMs = timeoutMs;
  }

  public listVerifiedModels(): ModelInfo[] {
    return listVerifiedModels();
  }

  public async *streamChat(
    request: AiChatRequest,
    signal?: AbortSignal,
  ): AsyncIterable<AiStreamChunk> {
    const model = assertAllowedModel(request.modelId);
    const abortSignal = combineAbortSignals(this.timeoutMs, signal);
    const contents = mapTurnsToContents(request.turns);

    try {
      const stream = await this.client.models.generateContentStream({
        model,
        contents,
        config: buildGenerateStreamConfig(request, model, abortSignal),
      });

      for await (const rawChunk of stream) {
        const filtered = extractVisibleChunk(rawChunk);
        const hasPayload =
          filtered.text.length > 0 ||
          filtered.thinking.length > 0 ||
          filtered.tokenCount !== undefined;
        if (hasPayload) {
          yield {
            deltaText: filtered.text,
            ...(filtered.thinking.length > 0 ? { thinkingText: filtered.thinking } : {}),
            ...(filtered.tokenCount !== undefined ? { tokenCount: filtered.tokenCount } : {}),
            ...(filtered.promptTokens !== undefined ? { promptTokens: filtered.promptTokens } : {}),
            ...(filtered.outputTokens !== undefined ? { outputTokens: filtered.outputTokens } : {}),
          };
        }
      }
    } catch (err) {
      throw toClassifiedAppError(err);
    }
  }

  public async generateTitle(prompt: string, signal?: AbortSignal): Promise<string> {
    const abortSignal = combineAbortSignals(this.timeoutMs, signal);
    try {
      const response = await this.client.models.generateContent({
        model: DEFAULT_MODEL_ID,
        contents: `Prompt: ${prompt.slice(0, 500)}`,
        config: {
          abortSignal,
          systemInstruction: TITLE_SYSTEM_PROMPT,
          maxOutputTokens: 32,
        },
      });
      const filtered = extractVisibleChunk(response);
      return sanitizeGeneratedTitle(filtered.text);
    } catch (err) {
      throw toClassifiedAppError(err);
    }
  }

  public generateStructuredJson(request: AiJsonRequest, signal?: AbortSignal): Promise<string> {
    return runGeminiStructuredJson(this.client, this.timeoutMs, request, signal);
  }
}
