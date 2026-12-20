import type { Message } from '@gemini-clone/shared';
import { FileText, Image as ImageIcon, RotateCcw, Sparkles } from 'lucide-react';
import { formatBytes } from '../../utils/file-guards';
import { MarkdownRenderer } from './MarkdownRenderer';
import { ThinkingAccordion } from './ThinkingAccordion';

export interface MessageBubbleProps {
  readonly message: Message;
  readonly isLastAssistant: boolean;
  readonly isStreaming: boolean;
  readonly onRegenerate: () => void;
}

export function MessageBubble({
  message,
  isLastAssistant,
  isStreaming,
  onRegenerate,
}: MessageBubbleProps) {
  if (message.role === 'user') {
    return (
      <article className="message-row message-row--user" aria-label="User message">
        <div className="user-bubble">
          {message.attachments.length > 0 ? (
            <div className="msg-attachments" aria-label="Message attachments">
              {message.attachments.map((att) => (
                <span key={att.id} className="msg-attachment-pill" title={att.originalName}>
                  {att.mimeType === 'application/pdf' ? (
                    <FileText size={13} aria-hidden="true" />
                  ) : (
                    <ImageIcon size={13} aria-hidden="true" />
                  )}
                  <span className="msg-attachment-pill__name">{att.originalName}</span>
                  <span>({formatBytes(att.byteSize)})</span>
                </span>
              ))}
            </div>
          ) : null}
          <div>{message.content}</div>
        </div>
      </article>
    );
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
