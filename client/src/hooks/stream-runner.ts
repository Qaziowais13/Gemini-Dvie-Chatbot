import type {
  DvieMode,
  Message,
  SseVisualPlanEvent,
  SseVisualStatusEvent,
} from '@gemini-clone/shared';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import { streamSsePost } from '../services/sse-client';
import { createChatStreamHandlers } from './chat-stream-handlers';
import { extractErrorState, isAbortError, type ChatErrorState } from './chat-stream-helpers';

export interface DvieStreamCallbacks {
  readonly mode?: DvieMode;
  readonly onVisualStatus?: (payload: SseVisualStatusEvent) => void;
  readonly onVisualPlan?: (payload: SseVisualPlanEvent) => void;
}

export interface StreamRunnerDeps {
  readonly abortRef: MutableRefObject<AbortController | null>;
  readonly inFlightRef: MutableRefObject<boolean>;
  readonly setMessages: Dispatch<SetStateAction<Message[]>>;
  readonly setDraft: Dispatch<SetStateAction<string>>;
  readonly setError: Dispatch<SetStateAction<ChatErrorState | null>>;
  readonly setIsStreaming: Dispatch<SetStateAction<boolean>>;
  readonly onConversationTouched: (id: string, title?: string) => void;
  readonly dvie?: DvieStreamCallbacks;
}

export interface StreamTarget {
  readonly convId: string;
  readonly url: string;
  readonly body: Record<string, unknown> | FormData;
  readonly assistantId: string;
  readonly optimisticUserId?: string;
  readonly draftToRestore?: string;
}

export async function runChatStream(deps: StreamRunnerDeps, target: StreamTarget): Promise<void> {
  const controller = new AbortController();
  deps.abortRef.current = controller;
  const bound = createChatStreamHandlers({
    conversationId: target.convId,
    tempAssistantId: target.assistantId,
    draftToRestore: target.draftToRestore,
    setMessages: deps.setMessages,
    setDraft: deps.setDraft,
    setError: deps.setError,
    onConversationTouched: deps.onConversationTouched,
    dvie: deps.dvie,
  });

  try {
    await streamSsePost(target.url, target.body, bound.handlers, controller.signal);
  } catch (err) {
    if (isAbortError(err) || controller.signal.aborted) {
      deps.setMessages((prev) =>
        prev.map((m) => (m.status === 'streaming' ? { ...m, status: 'stopped' } : m)),
      );
      return;
    }
    deps.setError(extractErrorState(err));
    if (target.draftToRestore && !bound.hasReceivedMeta()) {
      deps.setDraft(target.draftToRestore);
      deps.setMessages((prev) =>
        prev.filter((m) => m.id !== target.assistantId && m.id !== target.optimisticUserId),
      );
    } else {
      deps.setMessages((prev) =>
        prev.map((m) => (m.status === 'streaming' ? { ...m, status: 'stopped' } : m)),
      );
    }
  } finally {
    deps.abortRef.current = null;
    deps.inFlightRef.current = false;
    deps.setIsStreaming(false);
  }
}
