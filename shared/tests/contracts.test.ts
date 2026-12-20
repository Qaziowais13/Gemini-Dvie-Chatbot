import { describe, expect, it } from 'vitest';
import {
  ALLOWED_MIME_TYPES,
  DEFAULT_MODEL_ID,
  SSE_EVENT_NAMES,
  VERIFIED_MODELS,
  type ApiErrorPayload,
  type Conversation,
  type SseDoneEvent,
} from '../src/index.js';

describe('@gemini-clone/shared contracts', () => {
  it('exposes the curated verified Free-Tier model allow-list', () => {
    const modelIds = VERIFIED_MODELS.map((m) => m.id);
    expect(DEFAULT_MODEL_ID).toBe('models/gemini-3.5-flash-lite');
    expect(modelIds).toEqual([
      'models/gemini-3.5-flash-lite',
      'models/gemini-3-flash-preview',
      'models/gemini-3.1-flash-lite',
    ]);
    expect(VERIFIED_MODELS.filter((m) => m.isDefault)).toHaveLength(1);
    expect(modelIds).not.toContain('models/gemini-2.5-flash');
    expect(modelIds).not.toContain('models/gemini-pro-latest');
  });

  it('defines allowed MIME types and formal SSE event names', () => {
    expect(ALLOWED_MIME_TYPES).toEqual([
      'image/png',
      'image/jpeg',
      'image/webp',
      'application/pdf',
    ]);
    expect(SSE_EVENT_NAMES).toEqual([
      'meta',
      'thinking',
      'delta',
      'title',
      'visual_status',
      'visual_plan',
      'done',
      'error',
    ]);
  });

  it('supports typed conversation, error, and SSE payloads', () => {
    const conv: Conversation = {
      id: '00000000-0000-4000-8000-000000000001',
      title: 'New chat',
      modelId: DEFAULT_MODEL_ID,
      createdAt: '2026-12-20T00:00:00.000Z',
      updatedAt: '2026-12-20T00:00:00.000Z',
    };
    const err: ApiErrorPayload = {
      error: { code: 'RATE_LIMITED', message: 'Quota exceeded.', retryable: true },
    };
    const done: SseDoneEvent = {
      messageId: '00000000-0000-4000-8000-000000000002',
      status: 'stopped',
      usage: { promptTokens: 12, outputTokens: 24 },
    };
    expect(conv.modelId).toBe(DEFAULT_MODEL_ID);
    expect(err.error.retryable).toBe(true);
    expect(done.status).toBe('stopped');
  });
});
