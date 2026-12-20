import '@testing-library/jest-dom/vitest';
import { DEFAULT_MODEL_ID, VERIFIED_MODELS } from '@gemini-clone/shared';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { makeJsonRes, makeSamplePlan, makeSseRes } from './helpers/dvie-test-fixtures';

const CONV = {
  id: 'conv-dvie-1',
  title: 'Architecture Chat',
  modelId: DEFAULT_MODEL_ID,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe('DVIE end-to-end App integration', () => {
  it('populates panel from SSE, revisits earlier message visual, and survives unavailable status', async () => {
    const planA = makeSamplePlan('Auth Pipeline');
    const planB = makeSamplePlan('Cache Topology');
    let turn = 0;

    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method ?? 'GET';
      if (url === '/api/v1/models') {
        return Promise.resolve(
          makeJsonRes({ defaultModelId: DEFAULT_MODEL_ID, models: VERIFIED_MODELS }),
        );
      }
      if (url === '/api/v1/conversations' && method === 'GET') {
        return Promise.resolve(makeJsonRes({ conversations: [] }));
      }
      if (url === '/api/v1/conversations' && method === 'POST') {
        return Promise.resolve(makeJsonRes({ conversation: CONV }, 201));
      }
      if (url.endsWith('/visuals')) return Promise.resolve(makeJsonRes({ visuals: [] }));
      if (url.endsWith('/messages/stream')) {
        turn += 1;
        if (turn === 1) {
          return Promise.resolve(
            makeSseRes([
              'event: meta\ndata: {"conversationId":"conv-dvie-1","userMessageId":"u1","assistantMessageId":"a1","modelId":"models/gemini-3.5-flash-lite","turnIndex":1}\n\n',
              'event: delta\ndata: {"messageId":"a1","text":"Auth reply text."}\n\n',
              'event: visual_status\ndata: {"messageId":"a1","stage":"planning","label":"Planning auth visual"}\n\n',
              `event: visual_plan\ndata: ${JSON.stringify({ messageId: 'a1', visual: planA })}\n\n`,
              'event: done\ndata: {"messageId":"a1","status":"completed","usage":{"promptTokens":2,"outputTokens":4}}\n\n',
            ]),
          );
        }
        if (turn === 2) {
          return Promise.resolve(
            makeSseRes([
              'event: meta\ndata: {"conversationId":"conv-dvie-1","userMessageId":"u2","assistantMessageId":"a2","modelId":"models/gemini-3.5-flash-lite","turnIndex":2}\n\n',
              'event: delta\ndata: {"messageId":"a2","text":"Cache reply text."}\n\n',
              `event: visual_plan\ndata: ${JSON.stringify({ messageId: 'a2', visual: planB })}\n\n`,
              'event: done\ndata: {"messageId":"a2","status":"completed","usage":{"promptTokens":2,"outputTokens":4}}\n\n',
            ]),
          );
        }
        return Promise.resolve(
          makeSseRes([
            'event: meta\ndata: {"conversationId":"conv-dvie-1","userMessageId":"u3","assistantMessageId":"a3","modelId":"models/gemini-3.5-flash-lite","turnIndex":3}\n\n',
            'event: delta\ndata: {"messageId":"a3","text":"Plain text survives."}\n\n',
            'event: visual_status\ndata: {"messageId":"a3","stage":"unavailable","label":"Visual synthesis unavailable"}\n\n',
            'event: done\ndata: {"messageId":"a3","status":"completed","usage":{"promptTokens":2,"outputTokens":4}}\n\n',
          ]),
        );
      }
      return Promise.resolve(makeJsonRes({}));
    });

    render(<App />);
    const input = screen.getByLabelText('Prompt input');
    fireEvent.change(input, { target: { value: 'Explain auth flow' } });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: false });
    await waitFor(() => expect(screen.getByText('Auth Pipeline')).toBeInTheDocument());

    fireEvent.change(input, { target: { value: 'Explain caching' } });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: false });
    await waitFor(() => expect(screen.getByText('Cache Topology')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'View visual for response a1' }));
    expect(screen.getByText('Auth Pipeline')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'Fallback turn' } });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: false });
    await waitFor(() => expect(screen.getByText('Plain text survives.')).toBeInTheDocument());
    expect(screen.getByText('Visual synthesis unavailable')).toBeInTheDocument();
  });
});
