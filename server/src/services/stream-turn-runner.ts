import { randomUUID } from 'node:crypto';
import { classifyError } from '../errors/error-classifier.js';
import { loadInlineAttachments } from './attachment-loader.js';
import { assembleContext, MAX_CONTEXT_MESSAGES } from './context-assembler.js';
import { applyStreamChunk, maybeApplyAutoTitle, maybeApplyVisuals } from './stream-turn-helpers.js';
import {
  persistAssistantReply,
  type RunStreamTurnParams,
  type SseEmitFn,
  type StreamAccumulation,
  type StreamRunnerDeps,
} from './stream-turn-types.js';

export type { RunStreamTurnParams, SseEmitFn, StreamRunnerDeps };

function hasOutput(acc: StreamAccumulation): boolean {
  return acc.content.trim().length > 0 || acc.thinking.trim().length > 0;
}

export async function runStreamTurn(
  deps: StreamRunnerDeps,
  params: RunStreamTurnParams,
): Promise<void> {
  const { conversationId, userMessageId, modelId, turnIndex, signal, emit } = params;
  const assistantMessageId = randomUUID();
  emit('meta', { conversationId, userMessageId, assistantMessageId, modelId, turnIndex });

  const recent = deps.messageRepo.listRecentContext(conversationId, MAX_CONTEXT_MESSAGES);
  const inlineByMsg = await loadInlineAttachments(
    recent,
    deps.attachmentRepo,
    deps.uploadStore,
    deps.logger,
  );
  const { systemInstruction, turns } = assembleContext(recent, inlineByMsg);
  const acc: StreamAccumulation = {
    content: '',
    thinking: '',
    tokenCount: null,
    promptTokens: null,
    outputTokens: null,
  };

  try {
    const stream = deps.aiProvider.streamChat({ modelId, turns, systemInstruction }, signal);
    for await (const chunk of stream) {
      if (signal?.aborted) break;
      applyStreamChunk(acc, chunk, assistantMessageId, emit);
    }

    if (signal?.aborted) {
      if (hasOutput(acc)) {
        persistAssistantReply(deps, params, assistantMessageId, acc, 'stopped', null);
      }
      return;
    }

    persistAssistantReply(deps, params, assistantMessageId, acc, 'completed', null);
    await maybeApplyAutoTitle(deps, params);
    await maybeApplyVisuals(deps, params, assistantMessageId, acc.content);
    emit('done', {
      messageId: assistantMessageId,
      status: 'completed',
      usage: {
        promptTokens: acc.promptTokens,
        outputTokens: acc.outputTokens,
        tokenCount: acc.tokenCount,
      },
      tokenCount: acc.tokenCount,
    });
  } catch (err) {
    if (signal?.aborted) {
      if (hasOutput(acc)) {
        persistAssistantReply(deps, params, assistantMessageId, acc, 'stopped', null);
      }
      return;
    }
    const classified = classifyError(err);
    const errorBody = classified.payload.error;
    deps.logger.error('Stream turn failed', {
      conversationId,
      modelId,
      httpStatus: classified.httpStatus,
      code: errorBody.code,
      cause: err,
    });
    if (hasOutput(acc)) {
      persistAssistantReply(deps, params, assistantMessageId, acc, 'stopped', errorBody.code);
    }
    emit('error', errorBody);
  }
}
