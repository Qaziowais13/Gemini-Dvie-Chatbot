import type { ApiErrorBody } from './api.js';
import type { SseVisualPlanEvent, SseVisualStatusEvent } from './dvie-events.js';
import type { VerifiedModelId } from './models.js';

export type SseEventName =
  'meta' | 'thinking' | 'delta' | 'title' | 'visual_status' | 'visual_plan' | 'done' | 'error';

export const SSE_EVENT_NAMES: readonly SseEventName[] = [
  'meta',
  'thinking',
  'delta',
  'title',
  'visual_status',
  'visual_plan',
  'done',
  'error',
];

export interface SseMetaEvent {
  readonly conversationId: string;
  readonly userMessageId: string;
  readonly assistantMessageId: string;
  readonly modelId: VerifiedModelId;
  readonly turnIndex: number;
}

export interface SseThinkingEvent {
  readonly messageId?: string;
  readonly text: string;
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
  readonly tokenCount?: number | null;
}

export interface SseDoneEvent {
  readonly messageId: string;
  readonly status: 'complete' | 'completed' | 'stopped';
  readonly usage: SseTokenUsage;
  readonly tokenCount?: number | null;
}

export type SseErrorEvent = ApiErrorBody;

export interface SseEventMap {
  readonly meta: SseMetaEvent;
  readonly thinking: SseThinkingEvent;
  readonly delta: SseDeltaEvent;
  readonly title: SseTitleEvent;
  readonly visual_status: SseVisualStatusEvent;
  readonly visual_plan: SseVisualPlanEvent;
  readonly done: SseDoneEvent;
  readonly error: SseErrorEvent;
}
