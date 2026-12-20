import type { Message } from '@gemini-clone/shared';
import type { Dispatch, SetStateAction } from 'react';
import type { SseStreamHandlers } from '../services/sse-client';
import type { ChatErrorState } from './chat-stream-helpers';
import type { DvieStreamCallbacks } from './stream-runner';

export interface StreamHandlerConfig {
  readonly conversationId: string;
  readonly tempAssistantId: string;
  readonly draftToRestore?: string;
  readonly setMessages: Dispatch<SetStateAction<Message[]>>;
  readonly setDraft?: Dispatch<SetStateAction<string>>;
  readonly setError: Dispatch<SetStateAction<ChatErrorState | null>>;
  readonly onConversationTouched: (id: string, title?: string) => void;
  readonly dvie?: DvieStreamCallbacks;
}

export interface BoundStreamHandlers {
  readonly handlers: SseStreamHandlers;
  readonly hasReceivedMeta: () => boolean;
}

export function createChatStreamHandlers(config: StreamHandlerConfig): BoundStreamHandlers {
  const {
    conversationId,
    tempAssistantId,
    draftToRestore,
    setMessages,
    setDraft,
    setError,
    onConversationTouched,
    dvie,
  } = config;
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
    onThinking: (thought) => {
      const targetId = currentId;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === targetId ? { ...m, thinking: `${m.thinking ?? ''}${thought.text}` } : m,
        ),
      );
    },
    onDelta: (delta) => {
      const targetId = currentId;
      setMessages((prev) =>
        prev.map((m) => (m.id === targetId ? { ...m, content: m.content + delta.text } : m)),
      );
    },
    onTitle: (event) => onConversationTouched(event.conversationId, event.title),
    onVisualStatus: (event) => dvie?.onVisualStatus?.(event),
    onVisualPlan: (event) => dvie?.onVisualPlan?.(event),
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
      if (draftToRestore && setDraft) setDraft(draftToRestore);
      setMessages((prev) =>
        prev.flatMap((m) => {
          if (m.id !== targetId) return [m];
          return m.content || m.thinking ? [{ ...m, status: 'stopped' as const }] : [];
        }),
      );
    },
  };

  return { handlers, hasReceivedMeta: () => metaReceived };
}
