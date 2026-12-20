import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DEFAULT_MODEL_ID } from '@gemini-clone/shared';
import { App } from '../src/App';

describe('client workspace scaffold', () => {
  it('renders placeholder shell with default verified model from shared', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Gemini Clone' })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(DEFAULT_MODEL_ID))).toBeInTheDocument();
  });
});
