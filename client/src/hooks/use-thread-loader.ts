import { useEffect, type MutableRefObject } from 'react';
import { getConversation } from '../services/conversation-api';
import { extractErrorState } from './chat-stream-helpers';
import type { StreamRunnerDeps } from './stream-runner';

export function useThreadLoader(
  activeId: string | null,
  skipNextFetchRef: MutableRefObject<string | null>,
  deps: StreamRunnerDeps,
): void {
  const { abortRef, inFlightRef, setMessages, setIsStreaming, setError } = deps;

  useEffect(() => {
    if (activeId && skipNextFetchRef.current === activeId) {
      skipNextFetchRef.current = null;
      return;
    }
    abortRef.current?.abort();
    inFlightRef.current = false;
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
  }, [activeId, abortRef, inFlightRef, skipNextFetchRef, setMessages, setIsStreaming, setError]);
}
