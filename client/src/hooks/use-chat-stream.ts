import type { Conversation, Message, VerifiedModelId } from '@gemini-clone/shared';
import { useCallback, useMemo, useRef, useState } from 'react';
import { DEFAULT_ATTACHMENT_PROMPT, type ChatErrorState } from './chat-stream-helpers';
import { executeRegenerateTurn, executeSendTurn } from './stream-actions';
import type { StreamRunnerDeps } from './stream-runner';
import { useThreadLoader } from './use-thread-loader';

export interface UseChatStreamOptions {
  readonly activeId: string | null;
  readonly selectedModelId: VerifiedModelId;
  readonly ensureConversation: (modelId?: VerifiedModelId) => Promise<Conversation>;
  readonly onConversationTouched: (id: string, title?: string) => void;
}

export function useChatStream(options: UseChatStreamOptions) {
  const { activeId, selectedModelId, ensureConversation, onConversationTouched } = options;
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
    async (rawText: string, files: readonly File[] = []) => {
      const trimmed = rawText.trim();
      const content = trimmed || (files.length > 0 ? DEFAULT_ATTACHMENT_PROMPT : '');
      if (!content || isStreaming) return;
      setError(null);
      setIsStreaming(true);
      lastActionRef.current = () => sendMessage(content, files);
      await executeSendTurn({
        content,
        files,
        activeId,
        modelId: selectedModelId,
        baseTurn: messages.length,
        ensureConversation,
        skipNextFetchRef,
        deps,
      });
    },
    [activeId, deps, ensureConversation, isStreaming, messages.length, selectedModelId],
  );

  const regenerate = useCallback(async () => {
    if (!activeId || isStreaming) return;
    setError(null);
    setIsStreaming(true);
    lastActionRef.current = () => regenerate();
    await executeRegenerateTurn({
      activeId,
      modelId: selectedModelId,
      baseTurn: messages.length,
      deps,
    });
  }, [activeId, deps, isStreaming, messages.length, selectedModelId]);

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
