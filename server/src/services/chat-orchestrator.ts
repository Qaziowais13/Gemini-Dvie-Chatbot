import { assertAllowedModel } from '../ai/model-registry.js';
import { badRequestError, notFoundError } from '../errors/app-error.js';
import { runStreamTurn, type SseEmitFn, type StreamRunnerDeps } from './stream-turn-runner.js';
import { isDefaultConversationTitle } from './title-service.js';

export interface HandleStreamTurnInput {
  readonly conversationId: string;
  readonly content: string;
  readonly modelId?: string;
  readonly signal?: AbortSignal;
  readonly beginStream?: () => void;
  readonly emit: SseEmitFn;
}

export class ChatOrchestrator {
  private readonly deps: StreamRunnerDeps;

  public constructor(deps: StreamRunnerDeps) {
    this.deps = deps;
  }

  public async handleStreamTurn(input: HandleStreamTurnInput): Promise<void> {
    const trimmed = input.content.trim();
    if (trimmed.length === 0) {
      throw badRequestError('Message content must not be empty.', 'VALIDATION_ERROR');
    }

    const conversation = this.deps.conversationRepo.findById(input.conversationId);
    if (!conversation) {
      throw notFoundError('Conversation not found.');
    }

    const resolvedModelId = assertAllowedModel(input.modelId ?? conversation.modelId);
    const existing = this.deps.messageRepo.listByConversation(input.conversationId);
    const priorUserCount = existing.filter((m) => m.role === 'user').length;
    const shouldAutoTitle = priorUserCount === 0 && isDefaultConversationTitle(conversation.title);
    const lastTurn = existing.length === 0 ? -1 : (existing[existing.length - 1]?.turnIndex ?? -1);
    const userTurnIndex = lastTurn + 1;

    const userMsg = this.deps.messageRepo.create({
      conversationId: input.conversationId,
      role: 'user',
      content: trimmed,
      status: 'completed',
      turnIndex: userTurnIndex,
    });

    input.beginStream?.();
    await runStreamTurn(this.deps, {
      conversationId: input.conversationId,
      userMessageId: userMsg.id,
      modelId: resolvedModelId,
      turnIndex: userTurnIndex + 1,
      autoTitlePrompt: shouldAutoTitle ? trimmed : undefined,
      signal: input.signal,
      emit: input.emit,
    });
  }
}
