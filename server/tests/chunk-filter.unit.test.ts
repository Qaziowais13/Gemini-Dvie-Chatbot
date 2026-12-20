import { describe, expect, it } from 'vitest';
import { extractVisibleChunk } from '../src/ai/chunk-filter.js';
import { AppError } from '../src/errors/app-error.js';

describe('chunk filter', () => {
  it('routes part.thought strictly into thinking and never into visible text', () => {
    const result = extractVisibleChunk({
      candidates: [
        {
          finishReason: 'STOP',
          content: {
            parts: [
              { thought: true, text: 'Internal chain-of-thought reasoning.' },
              { text: 'Hello ' },
              { thought: false, text: 'world!' },
            ],
          },
        },
      ],
      usageMetadata: {
        promptTokenCount: 10,
        candidatesTokenCount: 5,
        totalTokenCount: 15,
      },
    });

    expect(result.text).toBe('Hello world!');
    expect(result.text).not.toContain('chain-of-thought');
    expect(result.thinking).toBe('Internal chain-of-thought reasoning.');
    expect(result.tokenCount).toBe(15);
    expect(result.promptTokens).toBe(10);
    expect(result.outputTokens).toBe(5);
  });

  it('handles missing, empty, or null candidates safely without throwing', () => {
    expect(extractVisibleChunk(null)).toEqual({ text: '', thinking: '' });
    expect(extractVisibleChunk(undefined)).toEqual({ text: '', thinking: '' });
    expect(extractVisibleChunk({ candidates: [] })).toEqual({ text: '', thinking: '' });
    expect(extractVisibleChunk({ candidates: [{}] })).toEqual({ text: '', thinking: '' });
  });

  it('throws 422 SAFETY_BLOCKED on safety finish reasons', () => {
    const blockedReasons = ['SAFETY', 'RECITATION', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII'];
    for (const finishReason of blockedReasons) {
      expect(() =>
        extractVisibleChunk({
          candidates: [{ finishReason, content: { parts: [{ text: 'blocked' }] } }],
        }),
      ).toThrow(AppError);

      try {
        extractVisibleChunk({ candidates: [{ finishReason }] });
      } catch (err) {
        const appErr = err as AppError;
        expect(appErr.httpStatus).toBe(422);
        expect(appErr.code).toBe('SAFETY_BLOCKED');
        expect(appErr.retryable).toBe(false);
      }
    }
  });
});
