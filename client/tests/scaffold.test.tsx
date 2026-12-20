import '@testing-library/jest-dom/vitest';
import { DEFAULT_MODEL_ID, VERIFIED_MODELS } from '@gemini-clone/shared';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('App shell integration smoke', () => {
  it('renders Gemini top bar, model selector, sidebar, empty welcome, and composer', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      const body =
        url === '/api/v1/models'
          ? { defaultModelId: DEFAULT_MODEL_ID, models: VERIFIED_MODELS }
          : { conversations: [] };
      return Promise.resolve(
        new Response(JSON.stringify(body), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    });

    render(<App />);
    expect(screen.getByRole('heading', { name: 'Gemini' })).toBeInTheDocument();
    expect(screen.getByLabelText('Select model')).toBeInTheDocument();
    expect(screen.getByText('Hello, how can I help today?')).toBeInTheDocument();
    expect(screen.getByLabelText('Prompt input')).toBeInTheDocument();
    expect(await screen.findByText('No conversations yet')).toBeInTheDocument();
  });
});
