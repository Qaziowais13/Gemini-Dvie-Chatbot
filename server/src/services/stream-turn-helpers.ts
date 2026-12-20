import type { AiStreamChunk } from '../ai/ai-provider.js';
import type {
  RunStreamTurnParams,
  SseEmitFn,
  StreamAccumulation,
  StreamRunnerDeps,
} from './stream-turn-types.js';

export function applyStreamChunk(
  acc: StreamAccumulation,
  chunk: AiStreamChunk,
  assistantMessageId: string,
  emit: SseEmitFn,
): void {
  if (chunk.thinkingText && chunk.thinkingText.length > 0) {
    acc.thinking += chunk.thinkingText;
    emit('thinking', { messageId: assistantMessageId, text: chunk.thinkingText });
  }
  if (chunk.deltaText.length > 0) {
    acc.content += chunk.deltaText;
    emit('delta', { messageId: assistantMessageId, text: chunk.deltaText });
  }
  if (chunk.tokenCount !== undefined) acc.tokenCount = chunk.tokenCount;
  if (chunk.promptTokens !== undefined) acc.promptTokens = chunk.promptTokens;
  if (chunk.outputTokens !== undefined) acc.outputTokens = chunk.outputTokens;
}

export async function maybeApplyAutoTitle(
  deps: StreamRunnerDeps,
  params: RunStreamTurnParams,
): Promise<void> {
  if (!params.autoTitlePrompt || !deps.titleService || params.signal?.aborted) return;
  try {
    const title = await deps.titleService.generateSafeTitle(params.autoTitlePrompt, params.signal);
    if (params.signal?.aborted) return;
    deps.conversationRepo.update(params.conversationId, { title });
    params.emit('title', { conversationId: params.conversationId, title });
  } catch (err) {
    deps.logger.warn('Auto-title persistence skipped after error', {
      conversationId: params.conversationId,
      cause: err,
    });
  }
}

export async function maybeApplyVisuals(
  deps: StreamRunnerDeps,
  params: RunStreamTurnParams,
  assistantMessageId: string,
  assistantReply: string,
): Promise<void> {
  if (!deps.dvieService || !params.userPrompt || params.signal?.aborted) return;
  await deps.dvieService.processTurn({
    messageId: assistantMessageId,
    prompt: params.userPrompt,
    assistantReply,
    modelId: params.modelId,
    mode: params.dvieMode,
    signal: params.signal,
    emit: params.emit,
  });
}
