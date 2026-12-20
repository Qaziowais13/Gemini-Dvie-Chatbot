import type { Conversation, DvieMode, VerifiedModelId } from '@gemini-clone/shared';
import type { MutableRefObject } from 'react';
import {
  buildStreamUrl,
  createOptimisticMessage,
  createTurnPair,
  extractErrorState,
  replaceTrailingAssistant,
} from './chat-stream-helpers';
import { runChatStream, type StreamRunnerDeps } from './stream-runner';

export type LastStreamAction =
  | { readonly kind: 'send'; readonly content: string; readonly files: readonly File[] }
  | { readonly kind: 'regenerate' };

export interface SendTurnInput {
  readonly content: string;
  readonly files: readonly File[];
  readonly activeId: string | null;
  readonly modelId: VerifiedModelId;
  readonly dvieMode?: DvieMode;
  readonly baseTurn: number;
  readonly ensureConversation: (modelId?: VerifiedModelId) => Promise<Conversation>;
  readonly skipNextFetchRef: MutableRefObject<string | null>;
  readonly deps: StreamRunnerDeps;
}

function buildStreamBody(
  content: string,
  modelId: VerifiedModelId,
  files: readonly File[],
  dvieMode?: DvieMode,
): Record<string, unknown> | FormData {
  const includeMode = dvieMode !== undefined && dvieMode !== 'auto';
  if (files.length === 0) {
    return includeMode ? { content, modelId, dvieMode } : { content, modelId };
  }
  const formData = new FormData();
  formData.append('content', content);
  formData.append('modelId', modelId);
  if (includeMode) formData.append('dvieMode', dvieMode);
  for (const file of files) {
    formData.append('files', file);
  }
  return formData;
}

export async function executeSendTurn(input: SendTurnInput): Promise<void> {
  const { content, files, modelId, dvieMode, baseTurn, ensureConversation, skipNextFetchRef } =
    input;
  const { deps } = input;
  let convId = input.activeId;
  if (!convId) {
    try {
      convId = (await ensureConversation(modelId)).id;
      skipNextFetchRef.current = convId;
    } catch (err) {
      deps.setError(extractErrorState(err));
      deps.inFlightRef.current = false;
      deps.setIsStreaming(false);
      return;
    }
  }
  const [userMsg, aiMsg] = createTurnPair(convId, content, baseTurn, files);
  deps.setDraft('');
  deps.setMessages((prev) => [...prev, userMsg, aiMsg]);
  await runChatStream(deps, {
    convId,
    url: buildStreamUrl(convId, 'messages/stream'),
    body: buildStreamBody(content, modelId, files, dvieMode),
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
