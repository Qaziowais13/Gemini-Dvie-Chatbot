import type { AllowedMimeType, MessageRole, ModelInfo } from '@gemini-clone/shared';

export interface AiTextPart {
  readonly type: 'text';
  readonly text: string;
}

export interface AiInlineDataPart {
  readonly type: 'inlineData';
  readonly mimeType: AllowedMimeType;
  readonly data: string;
}

export type AiContentPart = AiTextPart | AiInlineDataPart;

export interface AiTurn {
  readonly role: MessageRole;
  readonly parts: readonly AiContentPart[];
}

export interface AiChatRequest {
  readonly modelId: string;
  readonly turns: readonly AiTurn[];
  readonly systemInstruction?: string;
  readonly maxOutputTokens?: number;
}

export interface AiJsonRequest {
  readonly modelId: string;
  readonly systemInstruction: string;
  readonly prompt: string;
  readonly responseSchema: Record<string, unknown>;
  readonly maxOutputTokens?: number;
}

export interface AiStreamChunk {
  readonly deltaText: string;
  readonly thinkingText?: string;
  readonly tokenCount?: number;
  readonly promptTokens?: number;
  readonly outputTokens?: number;
}

export interface IAiProvider {
  listVerifiedModels(): ModelInfo[];
  streamChat(request: AiChatRequest, signal?: AbortSignal): AsyncIterable<AiStreamChunk>;
  generateTitle(prompt: string, signal?: AbortSignal): Promise<string>;
  generateStructuredJson?(request: AiJsonRequest, signal?: AbortSignal): Promise<string>;
}
