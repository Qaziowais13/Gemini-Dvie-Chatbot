import '@testing-library/jest-dom/vitest';
import type { Message } from '@gemini-clone/shared';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MessageBubble } from '../src/components/chat/MessageBubble';
import { ThinkingAccordion } from '../src/components/chat/ThinkingAccordion';

afterEach(cleanup);

describe('ThinkingAccordion (F-09)', () => {
  it('renders nothing when thinking is absent or whitespace-only', () => {
    const { container: c1 } = render(<ThinkingAccordion thinking={null} />);
    expect(c1.firstChild).toBeNull();

    const { container: c2 } = render(<ThinkingAccordion thinking="   " />);
    expect(c2.firstChild).toBeNull();
  });

  it('starts collapsed by default and toggles thought text independently from visible output', () => {
    const msg: Message = {
      id: 'm1',
      conversationId: 'c1',
      role: 'model',
      content: 'The answer is **3 minutes**.',
      thinking: 'Each machine produces 1 widget every 3 minutes.',
      status: 'completed',
      modelId: 'models/gemini-3-flash-preview',
      promptTokens: 10,
      outputTokens: 12,
      errorCode: null,
      turnIndex: 1,
      createdAt: '2026-01-01T00:00:00.000Z',
      attachments: [],
    };

    render(
      <MessageBubble message={msg} isLastAssistant isStreaming={false} onRegenerate={vi.fn()} />,
    );

    expect(screen.getByText('3 minutes')).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Thought process' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/Each machine produces/)).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Each machine produces/)).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/Each machine produces/)).not.toBeInTheDocument();
  });

  it('displays Thinking... label while streaming before final content arrives', () => {
    render(
      <ThinkingAccordion thinking="Evaluating constraints..." isStreaming hasContent={false} />,
    );
    expect(screen.getByRole('button', { name: 'Thinking...' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });
});
