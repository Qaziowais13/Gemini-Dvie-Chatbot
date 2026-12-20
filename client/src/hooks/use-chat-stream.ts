import type { Conversation, Message, VerifiedModelId } from '@gemini-clone/shared';
import { useCallback, useMemo, useRef, useState } from 'react';
import { DEFAULT_ATTACHMENT_PROMPT, type ChatErrorState } from './chat-stream-helpers';
import { executeRegenerateTurn, executeSendTurn, type LastStreamAction } from './stream-actions';
import type { DvieStreamCallbacks, StreamRunnerDeps } from './stream-runner';
import { useThreadLoader } from './use-thread-loader';

export interface UseChatStreamOptions {
  readonly activeId: string | null;
  readonly selectedModelId: VerifiedModelId;
  readonly ensureConversation: (modelId?: VerifiedModelId) => Promise<Conversation>;
  readonly onConversationTouched: (id: string, title?: string) => void;
  readonly dvie?: DvieStreamCallbacks;
}

export function useChatStream(options: UseChatStreamOptions) {
  const { activeId, selectedModelId, ensureConversation, onConversationTouched, dvie } = options;
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<ChatErrorState | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);
  const skipNextFetchRef = useRef<string | null>(null);
  const lastActionRef = useRef<LastStreamAction | null>(null);

  const deps = useMemo<StreamRunnerDeps>(
    () => ({
      abortRef,
      inFlightRef,
      setMessages,
      setDraft,
      setError,
      setIsStreaming,
      onConversationTouched,
      dvie,
    }),
    [dvie, onConversationTouched],
  );
  useThreadLoader(activeId, skipNextFetchRef, deps);

  const sendMessage = useCallback(
    async (rawText: string, files: readonly File[] = []) => {
      const content = rawText.trim() || (files.length > 0 ? DEFAULT_ATTACHMENT_PROMPT : '');
      if (!content || inFlightRef.current || isStreaming) return;
      inFlightRef.current = true;
      setError(null);
      setIsStreaming(true);
      lastActionRef.current = { kind: 'send', content, files };
      await executeSendTurn({
        content,
        files,
        activeId,
        modelId: selectedModelId,
        dvieMode: dvie?.mode,
        baseTurn: messages.length,
        ensureConversation,
        skipNextFetchRef,
        deps,
      });
    },
    [activeId, deps, dvie?.mode, ensureConversation, isStreaming, messages.length, selectedModelId],
  );

  const regenerate = useCallback(async () => {
    if (!activeId || inFlightRef.current || isStreaming) return;
    inFlightRef.current = true;
    setError(null);
    setIsStreaming(true);
    lastActionRef.current = { kind: 'regenerate' };
    const input = { activeId, modelId: selectedModelId, baseTurn: messages.length, deps };
    await executeRegenerateTurn(input);
  }, [activeId, deps, isStreaming, messages.length, selectedModelId]);

  const stopStreaming = useCallback(() => abortRef.current?.abort(), []);
  const clearError = useCallback(() => setError(null), []);
  const retry = useCallback(() => {
    const action = lastActionRef.current;
    if (!action) return;
    void (action.kind === 'send' ? sendMessage(action.content, action.files) : regenerate());
  }, [regenerate, sendMessage]);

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
