import type { Message } from '@gemini-clone/shared';
import { useEffect, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { getConversation } from '../services/conversation-api';
import { extractErrorState, type ChatErrorState } from './chat-stream-helpers';

export interface ThreadLoaderParams {
  readonly activeId: string | null;
  readonly abortRef: MutableRefObject<AbortController | null>;
  readonly skipNextFetchRef: MutableRefObject<string | null>;
  readonly setMessages: Dispatch<SetStateAction<Message[]>>;
  readonly setIsStreaming: Dispatch<SetStateAction<boolean>>;
  readonly setError: Dispatch<SetStateAction<ChatErrorState | null>>;
}

export function useThreadLoader(params: ThreadLoaderParams): void {
  const { activeId, abortRef, skipNextFetchRef, setMessages, setIsStreaming, setError } = params;

  useEffect(() => {
    if (activeId && skipNextFetchRef.current === activeId) {
      skipNextFetchRef.current = null;
      return;
    }
    abortRef.current?.abort();
    setIsStreaming(false);
    setError(null);
    if (!activeId) {
      setMessages([]);
      return;
    }
    let active = true;
    getConversation(activeId)
      .then((res) => active && setMessages([...res.messages]))
      .catch((err: unknown) => active && setError(extractErrorState(err)));
    return () => {
      active = false;
    };
  }, [activeId, abortRef, skipNextFetchRef, setMessages, setIsStreaming, setError]);
}
