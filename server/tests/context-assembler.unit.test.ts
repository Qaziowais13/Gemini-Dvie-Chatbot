import type { Message } from '@gemini-clone/shared';
import { describe, expect, it } from 'vitest';
import {
  assembleContext,
  MAX_CONTEXT_MESSAGES,
  SYSTEM_INSTRUCTION,
} from '../src/services/context-assembler.js';

function makeMessage(index: number, overrides: Partial<Message> = {}): Message {
  return {
    id: `msg-${index}`,
    conversationId: 'conv-1',
    role: index % 2 === 0 ? 'user' : 'model',
    content: `message-${index}`,
    status: 'completed',
    modelId: null,
    promptTokens: null,
    outputTokens: null,
    errorCode: null,
    turnIndex: index,
    createdAt: '2026-12-20T00:00:00.000Z',
    attachments: [],
    ...overrides,
  };
}

describe('context assembler', () => {
  it('excludes error and empty messages and preserves chronological order', () => {
    const input: Message[] = [
      makeMessage(0, { role: 'user', content: 'Hello' }),
      makeMessage(1, { role: 'model', content: 'Broken', status: 'error' }),
      makeMessage(2, { role: 'model', content: '   ', status: 'stopped' }),
      makeMessage(3, { role: 'model', content: 'Hi there!' }),
    ];

    const result = assembleContext(input);
    expect(result.systemInstruction).toBe(SYSTEM_INSTRUCTION);
    expect(result.turns).toEqual([
      { role: 'user', parts: [{ type: 'text', text: 'Hello' }] },
      { role: 'model', parts: [{ type: 'text', text: 'Hi there!' }] },
    ]);
  });

  it('caps assembled context to the latest 20 valid messages', () => {
    const messages = Array.from({ length: 26 }, (_, i) => makeMessage(i));
    const result = assembleContext(messages);

    expect(MAX_CONTEXT_MESSAGES).toBe(20);
    expect(result.turns).toHaveLength(20);
    expect(result.turns[0]?.parts[0]).toEqual({ type: 'text', text: 'message-6' });
    expect(result.turns[19]?.parts[0]).toEqual({ type: 'text', text: 'message-25' });
  });
});
