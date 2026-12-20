import '@testing-library/jest-dom/vitest';
import { DEFAULT_MODEL_ID, VERIFIED_MODELS } from '@gemini-clone/shared';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';

function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function sseRes(frames: readonly string[]): Response {
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(ctrl) {
      for (const frame of frames) ctrl.enqueue(enc.encode(frame));
      ctrl.close();
    },
  });
  return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
}

const CONV = {
  id: 'conv-err-1',
  title: 'New chat',
  modelId: DEFAULT_MODEL_ID,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Client duplicate-submit guard and SSE 429 retry recovery', () => {
  it('blocks duplicate concurrent submits and recovers via ErrorBanner Retry with draft preserved', async () => {
    let streamCalls = 0;
    const gate: { release: (() => void) | null } = { release: null };

    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method ?? 'GET';
      if (url === '/api/v1/models') {
        return Promise.resolve(
          jsonRes({ defaultModelId: DEFAULT_MODEL_ID, models: VERIFIED_MODELS }),
        );
      }
      if (url === '/api/v1/conversations' && method === 'GET') {
        return Promise.resolve(jsonRes({ conversations: [] }));
      }
      if (url === '/api/v1/conversations' && method === 'POST') {
        return Promise.resolve(jsonRes({ conversation: CONV }, 201));
      }
      if (url.endsWith('/messages/stream')) {
        streamCalls += 1;
        if (streamCalls === 1) {
          return new Promise<Response>((resolve) => {
            gate.release = () =>
              resolve(
                sseRes([
                  'event: meta\ndata: {"conversationId":"conv-err-1","userMessageId":"u1","assistantMessageId":"a1","modelId":"models/gemini-3.5-flash-lite","turnIndex":1}\n\n',
                  'event: error\ndata: {"code":"RATE_LIMITED","message":"Rate limit hit. Please retry.","retryable":true}\n\n',
                ]),
              );
          });
        }
        return Promise.resolve(
          sseRes([
            'event: meta\ndata: {"conversationId":"conv-err-1","userMessageId":"u2","assistantMessageId":"a2","modelId":"models/gemini-3.5-flash-lite","turnIndex":2}\n\n',
            'event: delta\ndata: {"messageId":"a2","text":"Recovered cleanly!"}\n\n',
            'event: done\ndata: {"messageId":"a2","status":"completed","usage":{"promptTokens":2,"outputTokens":4}}\n\n',
          ]),
        );
      }
      return Promise.resolve(jsonRes({}));
    });

    render(<App />);
    const input = screen.getByLabelText('Prompt input') as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: 'Retry this prompt' } });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: false });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: false });

    await waitFor(() => expect(streamCalls).toBe(1));
    gate.release?.();

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Rate limit hit'));
    expect(input.value).toBe('Retry this prompt');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(screen.getByText('Recovered cleanly!')).toBeInTheDocument());
    expect(streamCalls).toBe(2);
  });
});
