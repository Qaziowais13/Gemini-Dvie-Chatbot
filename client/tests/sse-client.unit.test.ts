import { afterEach, describe, expect, it, vi } from 'vitest';
import { streamSsePost } from '../src/services/sse-client';
import { makeSamplePlan, makeSseRes } from './helpers/dvie-test-fixtures';

afterEach(() => vi.restoreAllMocks());

describe('streamSsePost', () => {
  it('parses split LF/CRLF chunks including visual_status and visual_plan events', async () => {
    const planJson = JSON.stringify({ messageId: 'a1', visual: makeSamplePlan('Flow') });
    const chunks = [
      'event: meta\ndata: {"conversationId":"c1","userMessageId":"u1",',
      '"assistantMessageId":"a1","modelId":"models/gemini-3.5-flash-lite","turnIndex":1}\n\n',
      'event: delta\r\ndata: {"messageId":"a1","text":"Hel"}\r',
      '\n\r\nevent: delta\ndata: {"messageId":"a1","text":"lo"}\n\n',
      'event: title\ndata: {"conversationId":"c1","title":"Greeting"}\n\n',
      'event: visual_status\ndata: {"messageId":"a1","stage":"planning","label":"Planning visual"}\n\n',
      `event: visual_plan\ndata: ${planJson}\n\n`,
      'event: error\ndata: {"code":"RATE_LIMITED","message":"Busy","retryable":true}\n\n',
      'event: done\ndata: {"messageId":"a1","status":"completed","usage":{"promptTokens":2,"outputTokens":3}}\n\n',
    ];
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(makeSseRes(chunks));

    const deltas: string[] = [];
    const onMeta = vi.fn();
    const onTitle = vi.fn();
    const onVisualStatus = vi.fn();
    const onVisualPlan = vi.fn();
    const onDone = vi.fn();
    const onError = vi.fn();

    await streamSsePost(
      '/api/v1/conversations/c1/messages/stream',
      { content: 'hi' },
      {
        onMeta,
        onDelta: (d) => deltas.push(d.text),
        onTitle,
        onVisualStatus,
        onVisualPlan,
        onDone,
        onError,
      },
    );

    expect(onMeta).toHaveBeenCalledWith(expect.objectContaining({ assistantMessageId: 'a1' }));
    expect(deltas.join('')).toBe('Hello');
    expect(onTitle).toHaveBeenCalledWith({ conversationId: 'c1', title: 'Greeting' });
    expect(onVisualStatus).toHaveBeenCalledWith({
      messageId: 'a1',
      stage: 'planning',
      label: 'Planning visual',
    });
    expect(onVisualPlan).toHaveBeenCalledWith(
      expect.objectContaining({
        messageId: 'a1',
        visual: expect.objectContaining({ title: 'Flow' }),
      }),
    );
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
      return Promise.resolve(makeSseRes(['event: delta\ndata: {"messageId":"a1","text":"x"}\n\n']));
    });

    controller.abort();
    await expect(streamSsePost('/api/v1/test', {}, {}, controller.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
