import type { Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { createSseWriter } from '../src/controllers/sse-writer.js';

function createMockResponse() {
  const headers = new Map<string, string>();
  const written: string[] = [];
  let ended = false;

  const mock = {
    statusCode: 0,
    destroyed: false,
    get writableEnded(): boolean {
      return ended;
    },
    status: vi.fn((code: number) => {
      mock.statusCode = code;
      return mock;
    }),
    setHeader: vi.fn((name: string, value: string) => {
      headers.set(name, value);
    }),
    flushHeaders: vi.fn(),
    write: vi.fn((chunk: string) => {
      written.push(chunk);
      return true;
    }),
    end: vi.fn(() => {
      ended = true;
    }),
  };

  return { mock, headers, written };
}

describe('SSE writer', () => {
  it('sets mandatory SSE headers, flushes, formats frames, and no-ops after close', () => {
    const { mock, headers, written } = createMockResponse();
    const writer = createSseWriter(mock as unknown as Response);

    expect(mock.statusCode).toBe(200);
    expect(headers.get('Content-Type')).toContain('text/event-stream');
    expect(headers.get('Cache-Control')).toContain('no-cache');
    expect(headers.get('Connection')).toBe('keep-alive');
    expect(headers.get('X-Accel-Buffering')).toBe('no');
    expect(mock.flushHeaders).toHaveBeenCalledTimes(1);
    expect(writer.isClosed()).toBe(false);

    writer.sendEvent('delta', { messageId: 'm1', text: 'chunk-1' });
    expect(written).toEqual(['event: delta\ndata: {"messageId":"m1","text":"chunk-1"}\n\n']);

    writer.end();
    expect(writer.isClosed()).toBe(true);

    writer.sendEvent('delta', { messageId: 'm1', text: 'ignored' });
    writer.end();
    expect(written).toHaveLength(1);
    expect(mock.end).toHaveBeenCalledTimes(1);
  });
});
