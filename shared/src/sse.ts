import type { ApiErrorPayload } from './api.js';
import type { VerifiedModelId } from './models.js';

export type SseEventName = 'meta' | 'delta' | 'title' | 'done' | 'error';

export const SSE_EVENT_NAMES: readonly SseEventName[] = ['meta', 'delta', 'title', 'done', 'error'];

export interface SseMetaEvent {
  readonly conversationId: string;
  readonly userMessageId: string;
  readonly assistantMessageId: string;
  readonly modelId: VerifiedModelId;
  readonly turnIndex: number;
}

export interface SseDeltaEvent {
  readonly messageId: string;
  readonly text: string;
}

export interface SseTitleEvent {
  readonly conversationId: string;
  readonly title: string;
}

export interface SseTokenUsage {
  readonly promptTokens: number | null;
  readonly outputTokens: number | null;
}

export interface SseDoneEvent {
  readonly messageId: string;
  readonly status: 'complete' | 'stopped';
  readonly usage: SseTokenUsage;
}

export type SseErrorEvent = ApiErrorPayload;

export interface SseEventMap {
  readonly meta: SseMetaEvent;
  readonly delta: SseDeltaEvent;
  readonly title: SseTitleEvent;
  readonly done: SseDoneEvent;
  readonly error: SseErrorEvent;
}
