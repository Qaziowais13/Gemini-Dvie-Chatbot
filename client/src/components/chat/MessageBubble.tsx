import type { Message } from '@gemini-clone/shared';
import { Eye, RotateCcw, Sparkles } from 'lucide-react';
import { MarkdownRenderer } from './MarkdownRenderer';
import { ThinkingAccordion } from './ThinkingAccordion';
import { UserBubble } from './UserBubble';

export interface MessageBubbleProps {
  readonly message: Message;
  readonly isLastAssistant: boolean;
  readonly isStreaming: boolean;
  readonly hasVisual?: boolean;
  readonly isVisualActive?: boolean;
  readonly onRegenerate: () => void;
  readonly onViewVisual?: (messageId: string) => void;
}

export function MessageBubble({
  message,
  isLastAssistant,
  isStreaming,
  hasVisual = false,
  isVisualActive = false,
  onRegenerate,
  onViewVisual,
}: MessageBubbleProps) {
  if (message.role === 'user') {
    return <UserBubble message={message} />;
  }

  const liveStreaming = message.status === 'streaming';
  const showRegenerate = isLastAssistant && !isStreaming;

  return (
    <article className="message-row message-row--model" aria-label="Assistant response">
      <div className={`model-avatar${liveStreaming ? ' model-avatar--pulse' : ''}`}>
        <Sparkles size={16} aria-hidden="true" />
      </div>
      <div className="model-content">
        <ThinkingAccordion
          thinking={message.thinking}
          isStreaming={liveStreaming}
          hasContent={message.content.length > 0}
        />
        {message.content ? (
          <MarkdownRenderer content={message.content} isStreaming={liveStreaming} />
        ) : liveStreaming ? (
          <div className="streaming-dots" aria-label="Generating response">
            <span />
            <span />
            <span />
          </div>
        ) : null}

        <div className="model-footer">
          {message.status === 'stopped' ? <span className="status-pill">Stopped</span> : null}
          {hasVisual && onViewVisual ? (
            <button
              type="button"
              className={`action-chip${isVisualActive ? ' action-chip--active' : ''}`}
              onClick={() => onViewVisual(message.id)}
              aria-label={`View visual for response ${message.id}`}
            >
              <Eye size={14} aria-hidden="true" />
              <span>View Visual</span>
            </button>
          ) : null}
          {showRegenerate ? (
            <button
              type="button"
              className="action-chip"
              onClick={onRegenerate}
              aria-label="Regenerate response"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Regenerate</span>
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
