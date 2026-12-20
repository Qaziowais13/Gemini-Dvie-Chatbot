import type { Conversation, Message } from '@gemini-clone/shared';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  buildStreamUrl,
  createOptimisticMessage,
  createTurnPair,
  extractErrorState,
  replaceTrailingAssistant,
  type ChatErrorState,
} from './chat-stream-helpers';
import { runChatStream, type StreamRunnerDeps } from './stream-runner';
import { useThreadLoader } from './use-thread-loader';

export interface UseChatStreamOptions {
  readonly activeId: string | null;
  readonly ensureConversation: () => Promise<Conversation>;
  readonly onConversationTouched: (id: string, title?: string) => void;
}

export function useChatStream(options: UseChatStreamOptions) {
  const { activeId, ensureConversation, onConversationTouched } = options;
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<ChatErrorState | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const skipNextFetchRef = useRef<string | null>(null);
  const lastActionRef = useRef<(() => Promise<void>) | null>(null);

  useThreadLoader({ activeId, abortRef, skipNextFetchRef, setMessages, setIsStreaming, setError });
  const deps = useMemo<StreamRunnerDeps>(
    () => ({ abortRef, setMessages, setDraft, setError, setIsStreaming, onConversationTouched }),
    [onConversationTouched],
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      const content = rawText.trim();
      if (!content || isStreaming) return;
      setError(null);
      setIsStreaming(true);
      lastActionRef.current = () => sendMessage(content);

      let convId = activeId;
      if (!convId) {
        try {
          convId = (await ensureConversation()).id;
          skipNextFetchRef.current = convId;
        } catch (err) {
          setError(extractErrorState(err));
          setIsStreaming(false);
          return;
        }
      }
      const [userMsg, aiMsg] = createTurnPair(convId, content, messages.length);
      setDraft('');
      setMessages((prev) => [...prev, userMsg, aiMsg]);
      const url = buildStreamUrl(convId, 'messages/stream');
      await runChatStream(deps, {
        convId,
        url,
        body: { content },
        assistantId: aiMsg.id,
        optimisticUserId: userMsg.id,
        draftToRestore: content,
      });
    },
    [activeId, deps, ensureConversation, isStreaming, messages.length],
  );

  const regenerate = useCallback(async () => {
    if (!activeId || isStreaming) return;
    setError(null);
    setIsStreaming(true);
    lastActionRef.current = () => regenerate();
    const aiMsg = createOptimisticMessage(activeId, 'model', '', messages.length, 'streaming');
    setMessages((prev) => replaceTrailingAssistant(prev, aiMsg));
    const url = buildStreamUrl(activeId, 'regenerate');
    await runChatStream(deps, { convId: activeId, url, body: {}, assistantId: aiMsg.id });
  }, [activeId, deps, isStreaming, messages.length]);

  const stopStreaming = useCallback(() => abortRef.current?.abort(), []);
  const retry = useCallback(() => void lastActionRef.current?.(), []);
  const clearError = useCallback(() => setError(null), []);

  return {
    messages,
    draft,
    isStreaming,
    error,
    setDraft,
    sendMessage,
    stopStreaming,
    regenerate,
    retry,
    clearError,
  };
}
