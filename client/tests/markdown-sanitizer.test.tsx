import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MarkdownRenderer } from '../src/components/chat/MarkdownRenderer';

afterEach(cleanup);

describe('MarkdownRenderer XSS sanitization and streaming', () => {
  it('neutralizes script, img onerror, iframe, and javascript: links', () => {
    const hostile = [
      '<script>window.__pwned = true</script>',
      '<img src="x" onerror="window.__pwned = true" />',
      '<iframe src="https://evil.example/embed"></iframe>',
      '[Click me](javascript:alert(1))',
      '[Safe link](https://example.com)',
    ].join('\n\n');

    const { container } = render(<MarkdownRenderer content={hostile} />);
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.querySelector('img[onerror]')).toBeNull();
    expect(container.querySelector('a[href^="javascript:"]')).toBeNull();

    const safeLink = screen.getByRole('link', { name: 'Safe link' });
    expect(safeLink).toHaveAttribute('href', 'https://example.com');
    expect(safeLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders GFM tables, lists, and unclosed streaming code fences cleanly', () => {
    const md = [
      '| Name | Value |',
      '| --- | --- |',
      '| SSE | One-way |',
      '',
      '- Item one',
      '- Item two',
      '',
      '```ts',
      'const total = 42;',
    ].join('\n');

    const { container } = render(<MarkdownRenderer content={md} isStreaming />);
    expect(container.querySelector('table')).toBeInTheDocument();
    expect(screen.getByText('One-way')).toBeInTheDocument();
    expect(screen.getByText('Item two')).toBeInTheDocument();
    expect(screen.getByText('ts')).toBeInTheDocument();
    expect(container.querySelector('code')?.textContent).toContain('const total = 42;');
  });
});
