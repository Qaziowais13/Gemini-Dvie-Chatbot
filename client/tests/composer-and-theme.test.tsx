import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PromptComposer } from '../src/components/composer/PromptComposer';
import { ThemeToggle } from '../src/components/layout/ThemeToggle';
import { THEME_STORAGE_KEY, useTheme } from '../src/hooks/use-theme';

function ThemeHarness() {
  const { theme, toggleTheme } = useTheme();
  return <ThemeToggle theme={theme} onToggle={toggleTheme} />;
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('PromptComposer and Theme persistence', () => {
  it('submits on Enter, preserves newline on Shift+Enter, and swaps Send to Stop', () => {
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    const { rerender } = render(
      <PromptComposer
        value="Hello Gemini"
        isStreaming={false}
        onChange={vi.fn()}
        onSubmit={onSubmit}
        onStop={onStop}
      />,
    );

    const input = screen.getByLabelText('Prompt input');
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: true });
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: 'Enter', shiftKey: false });
    expect(onSubmit).toHaveBeenCalledWith('Hello Gemini');

    rerender(
      <PromptComposer
        value="Hello Gemini"
        isStreaming
        onChange={vi.fn()}
        onSubmit={onSubmit}
        onStop={onStop}
      />,
    );
    const stopBtn = screen.getByRole('button', { name: 'Stop generating' });
    fireEvent.click(stopBtn);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('persists Light and Dark theme selection in localStorage', () => {
    render(<ThemeHarness />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    fireEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });
});
