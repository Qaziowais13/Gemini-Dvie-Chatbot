import type { Conversation, VerifiedModelId } from '@gemini-clone/shared';
import type { MutableRefObject } from 'react';
import {
  buildStreamUrl,
  createOptimisticMessage,
  createTurnPair,
  extractErrorState,
  replaceTrailingAssistant,
} from './chat-stream-helpers';
import { runChatStream, type StreamRunnerDeps } from './stream-runner';

export interface SendTurnInput {
  readonly content: string;
  readonly activeId: string | null;
  readonly modelId: VerifiedModelId;
  readonly baseTurn: number;
  readonly ensureConversation: (modelId?: VerifiedModelId) => Promise<Conversation>;
  readonly skipNextFetchRef: MutableRefObject<string | null>;
  readonly deps: StreamRunnerDeps;
}

export async function executeSendTurn(input: SendTurnInput): Promise<void> {
  const { content, modelId, baseTurn, ensureConversation, skipNextFetchRef, deps } = input;
  let convId = input.activeId;
  if (!convId) {
    try {
      convId = (await ensureConversation(modelId)).id;
      skipNextFetchRef.current = convId;
    } catch (err) {
      deps.setError(extractErrorState(err));
      deps.setIsStreaming(false);
      return;
    }
  }
  const [userMsg, aiMsg] = createTurnPair(convId, content, baseTurn);
  deps.setDraft('');
  deps.setMessages((prev) => [...prev, userMsg, aiMsg]);
  await runChatStream(deps, {
    convId,
    url: buildStreamUrl(convId, 'messages/stream'),
    body: { content, modelId },
    assistantId: aiMsg.id,
    optimisticUserId: userMsg.id,
    draftToRestore: content,
  });
}

export interface RegenerateTurnInput {
  readonly activeId: string;
  readonly modelId: VerifiedModelId;
  readonly baseTurn: number;
  readonly deps: StreamRunnerDeps;
}

export async function executeRegenerateTurn(input: RegenerateTurnInput): Promise<void> {
  const { activeId, modelId, baseTurn, deps } = input;
  const aiMsg = createOptimisticMessage(activeId, 'model', '', baseTurn, 'streaming');
  deps.setMessages((prev) => replaceTrailingAssistant(prev, aiMsg));
  await runChatStream(deps, {
    convId: activeId,
    url: buildStreamUrl(activeId, 'regenerate'),
    body: { modelId },
    assistantId: aiMsg.id,
  });
}
