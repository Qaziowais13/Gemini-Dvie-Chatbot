import '@testing-library/jest-dom/vitest';
import { DEFAULT_MODEL_ID, VERIFIED_MODELS } from '@gemini-clone/shared';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function sseResponse(frames: readonly string[]): Response {
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(ctrl) {
      for (const frame of frames) ctrl.enqueue(enc.encode(frame));
      ctrl.close();
    },
  });
  return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Live SSE title sync and modelId propagation', () => {
  it('updates sidebar and TopBar title immediately on SSE title event', async () => {
    const sentBodies: unknown[] = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method ?? 'GET';
      if (url === '/api/v1/models') {
        return Promise.resolve(
          jsonResponse({ defaultModelId: DEFAULT_MODEL_ID, models: VERIFIED_MODELS }),
        );
      }
      if (url === '/api/v1/conversations' && method === 'GET') {
        return Promise.resolve(jsonResponse({ conversations: [] }));
      }
      if (url === '/api/v1/conversations' && method === 'POST') {
        sentBodies.push(JSON.parse(String(init?.body ?? '{}')));
        return Promise.resolve(
          jsonResponse(
            {
              conversation: {
                id: 'conv-live-1',
                title: 'New chat',
                modelId: 'models/gemini-3-flash-preview',
                createdAt: '2026-01-01T00:00:00.000Z',
                updatedAt: '2026-01-01T00:00:00.000Z',
              },
            },
            201,
          ),
        );
      }
      if (url.endsWith('/messages/stream')) {
        sentBodies.push(JSON.parse(String(init?.body ?? '{}')));
        return Promise.resolve(
          sseResponse([
            'event: meta\ndata: {"conversationId":"conv-live-1","userMessageId":"u1","assistantMessageId":"a1","modelId":"models/gemini-3-flash-preview","turnIndex":1}\n\n',
            'event: delta\ndata: {"messageId":"a1","text":"Qubits use superposition."}\n\n',
            'event: title\ndata: {"conversationId":"conv-live-1","title":"Quantum Basics"}\n\n',
            'event: done\ndata: {"messageId":"a1","status":"completed","usage":{"promptTokens":4,"outputTokens":6}}\n\n',
          ]),
        );
      }
      return Promise.resolve(jsonResponse({}));
    });

    render(<App />);
    const select = screen.getByLabelText('Select model');
    fireEvent.change(select, { target: { value: 'models/gemini-3-flash-preview' } });

    const input = screen.getByLabelText('Prompt input');
    fireEvent.change(input, { target: { value: 'Explain qubits' } });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: false });

    await waitFor(() => {
      expect(screen.getAllByText('Quantum Basics').length).toBeGreaterThanOrEqual(2);
    });
    expect(screen.getByText('Qubits use superposition.')).toBeInTheDocument();
    expect(sentBodies[0]).toEqual({ modelId: 'models/gemini-3-flash-preview' });
    expect(sentBodies[1]).toEqual({
      content: 'Explain qubits',
      modelId: 'models/gemini-3-flash-preview',
    });
  });
});
