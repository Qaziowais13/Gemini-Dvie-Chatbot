import { afterEach, describe, expect, it, vi } from 'vitest';
import { streamSsePost } from '../src/services/sse-client';

function makeStreamResponse(chunks: readonly string[]): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream' },
  });
}

afterEach(() => vi.restoreAllMocks());

describe('streamSsePost', () => {
  it('parses split LF and CRLF chunks across meta, delta, title, done, and error', async () => {
    const chunks = [
      'event: meta\ndata: {"conversationId":"c1","userMessageId":"u1",',
      '"assistantMessageId":"a1","modelId":"models/gemini-3.5-flash-lite","turnIndex":1}\n\n',
      'event: delta\r\ndata: {"messageId":"a1","text":"Hel"}\r',
      '\n\r\nevent: delta\ndata: {"messageId":"a1","text":"lo"}\n\n',
      'event: title\ndata: {"conversationId":"c1","title":"Greeting"}\n\n',
      'event: error\ndata: {"code":"RATE_LIMITED","message":"Busy","retryable":true}\n\n',
      'event: done\ndata: {"messageId":"a1","status":"completed","usage":{"promptTokens":2,"outputTokens":3}}\n\n',
    ];
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(makeStreamResponse(chunks));

    const deltas: string[] = [];
    const onMeta = vi.fn();
    const onTitle = vi.fn();
    const onDone = vi.fn();
    const onError = vi.fn();

    await streamSsePost(
      '/api/v1/conversations/c1/messages/stream',
      { content: 'hi' },
      {
        onMeta,
        onDelta: (d) => deltas.push(d.text),
        onTitle,
        onDone,
        onError,
      },
    );

    expect(onMeta).toHaveBeenCalledWith(expect.objectContaining({ assistantMessageId: 'a1' }));
    expect(deltas.join('')).toBe('Hello');
    expect(onTitle).toHaveBeenCalledWith({ conversationId: 'c1', title: 'Greeting' });
    expect(onError).toHaveBeenCalledWith({
      code: 'RATE_LIMITED',
      message: 'Busy',
      retryable: true,
    });
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ status: 'completed' }));
  });

  it('honors AbortSignal and stops dispatching once aborted', async () => {
    const controller = new AbortController();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation((_url, init) => {
      if (init?.signal?.aborted) {
        return Promise.reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
      }
      return Promise.resolve(
        makeStreamResponse(['event: delta\ndata: {"messageId":"a1","text":"x"}\n\n']),
      );
    });

    controller.abort();
    await expect(streamSsePost('/api/v1/test', {}, {}, controller.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
