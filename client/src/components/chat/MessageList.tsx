import type { Message } from '@gemini-clone/shared';
import { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';

export interface MessageListProps {
  readonly messages: readonly Message[];
  readonly isStreaming: boolean;
  readonly visualMessageIds?: ReadonlySet<string>;
  readonly activeVisualMessageId?: string | null;
  readonly onRegenerate: () => void;
  readonly onViewVisual?: (messageId: string) => void;
}

export function MessageList({
  messages,
  isStreaming,
  visualMessageIds,
  activeVisualMessageId = null,
  onRegenerate,
  onViewVisual,
}: MessageListProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const stickToBottomRef = useRef(true);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const lastMessage = messages[messages.length - 1];
  const lastContentLen = lastMessage?.content.length ?? 0;

  useEffect(() => {
    if (stickToBottomRef.current && typeof bottomRef.current?.scrollIntoView === 'function') {
      bottomRef.current.scrollIntoView({ behavior: isStreaming ? 'auto' : 'smooth' });
    }
  }, [messages.length, lastContentLen, isStreaming]);

  let lastAssistantIndex = -1;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i]?.role === 'model') {
      lastAssistantIndex = i;
      break;
    }
  }

  return (
    <div ref={containerRef} className="message-list" onScroll={handleScroll}>
      <div className="message-list__inner">
        {messages.map((message, index) => (
          <MessageBubble
            key={message.id}
            message={message}
            isLastAssistant={index === lastAssistantIndex}
            isStreaming={isStreaming}
            hasVisual={visualMessageIds?.has(message.id) ?? false}
            isVisualActive={activeVisualMessageId === message.id}
            onRegenerate={onRegenerate}
            onViewVisual={onViewVisual}
          />
        ))}
        <div ref={bottomRef} aria-hidden="true" />
      </div>
    </div>
  );
}
