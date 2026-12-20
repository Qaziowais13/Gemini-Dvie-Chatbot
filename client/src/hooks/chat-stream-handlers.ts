import type { Message } from '@gemini-clone/shared';
import type { Dispatch, SetStateAction } from 'react';
import type { SseStreamHandlers } from '../services/sse-client';
import type { ChatErrorState } from './chat-stream-helpers';

export interface StreamHandlerConfig {
  readonly conversationId: string;
  readonly tempAssistantId: string;
  readonly setMessages: Dispatch<SetStateAction<Message[]>>;
  readonly setError: Dispatch<SetStateAction<ChatErrorState | null>>;
  readonly onConversationTouched: (id: string, title?: string) => void;
}

export interface BoundStreamHandlers {
  readonly handlers: SseStreamHandlers;
  readonly hasReceivedMeta: () => boolean;
}

export function createChatStreamHandlers(config: StreamHandlerConfig): BoundStreamHandlers {
  const { conversationId, tempAssistantId, setMessages, setError, onConversationTouched } = config;
  let currentId = tempAssistantId;
  let metaReceived = false;

  const handlers: SseStreamHandlers = {
    onMeta: (meta) => {
      metaReceived = true;
      const previousId = currentId;
      currentId = meta.assistantMessageId;
      setMessages((prev) =>
        prev.map((m) => (m.id === previousId ? { ...m, id: meta.assistantMessageId } : m)),
      );
    },
    onDelta: (delta) => {
      const targetId = currentId;
      setMessages((prev) =>
        prev.map((m) => (m.id === targetId ? { ...m, content: m.content + delta.text } : m)),
      );
    },
    onTitle: (event) => {
      onConversationTouched(event.conversationId, event.title);
    },
    onDone: (done) => {
      const targetId = currentId;
      setMessages((prev) =>
        prev.map((m) => (m.id === targetId ? { ...m, status: done.status } : m)),
      );
      onConversationTouched(conversationId);
    },
    onError: (err) => {
      const targetId = currentId;
      setError({ message: err.message, retryable: err.retryable });
      setMessages((prev) =>
        prev.map((m) =>
          m.id === targetId ? { ...m, status: m.content ? 'stopped' : 'error' } : m,
        ),
      );
    },
  };

  return {
    handlers,
    hasReceivedMeta: () => metaReceived,
  };
}
