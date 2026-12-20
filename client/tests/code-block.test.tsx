import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CodeBlock } from '../src/components/chat/CodeBlock';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('CodeBlock', () => {
  it('shows language badge and copies exact snippet with Copied! feedback', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const snippet = 'function add(a: number, b: number) {\n  return a + b;\n}';
    const { container } = render(<CodeBlock code={snippet} language="typescript" />);

    expect(screen.getByText('typescript')).toBeInTheDocument();
    expect(container.querySelector('pre code')?.textContent).toBe(snippet);

    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(writeText).toHaveBeenCalledWith(snippet);
    await waitFor(() => expect(screen.getByText('Copied!')).toBeInTheDocument());
  });

  it('falls back to text label when language is omitted', () => {
    render(<CodeBlock code="plain output" />);
    expect(screen.getByText('text')).toBeInTheDocument();
  });
});
